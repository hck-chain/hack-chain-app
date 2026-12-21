// tests/setup-env.js runs this guard before any test file loads ../models, which calls dotenv and
// prefers these URLs. A developer's .env can name the production database, and a suite that
// loads the real models would then run sync()/destroy() against it.
const fs = require("fs");
const os = require("os");
const path = require("path");

const { assertLocalDatabase } = require("./guardLocalDatabase");

const URL_VARS = ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "DB_DATABASE_URL"];
const REMOTE = "postgres://app_user:s3cretpass@ep-prod-123.neon.tech/hackchain?sslmode=require";

describe("assertLocalDatabase", () => {
  let dir;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "guard-local-db-"));
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const envFile = (contents) => {
    const file = path.join(dir, ".env");
    fs.writeFileSync(file, contents);
    return [file];
  };
  const missingFile = () => [path.join(dir, "no-such.env")];

  it("accepts an environment with no database URL at all", () => {
    expect(() => assertLocalDatabase({ env: {}, envFiles: missingFile() })).not.toThrow();
  });

  it.each(URL_VARS.flatMap((name) => ["localhost", "127.0.0.1"].map((host) => [name, host])))(
    "accepts %s pointing at %s",
    (name, host) => {
      const env = { [name]: `postgres://postgres:postgres@${host}:5433/hackchain` };
      expect(() => assertLocalDatabase({ env, envFiles: missingFile() })).not.toThrow();
    }
  );

  it.each(URL_VARS)("rejects %s pointing at a remote host, naming the variable but not its value", (name) => {
    let error;
    try {
      assertLocalDatabase({ env: { [name]: REMOTE }, envFiles: missingFile() });
    } catch (err) {
      error = err;
    }

    expect(error).toBeDefined();
    expect(error.message).toContain(name);
    expect(error.message).not.toContain("s3cretpass");
    expect(error.message).not.toContain("neon.tech");
  });

  it("rejects a remote URL that only lives in the .env file", () => {
    const envFiles = envFile(`DB_DATABASE_URL=${REMOTE}\n`);

    expect(() => assertLocalDatabase({ env: {}, envFiles })).toThrow(/DB_DATABASE_URL/);
  });

  it("lets a local value in the environment win over the file, as dotenv does", () => {
    const envFiles = envFile(`DATABASE_URL=${REMOTE}\n`);
    const env = { DATABASE_URL: "postgres://postgres:postgres@localhost:5433/hackchain" };

    expect(() => assertLocalDatabase({ env, envFiles })).not.toThrow();
  });

  it.each([
    ["a host that merely starts with localhost", "postgres://u:p@localhost.evil.com/db"],
    ["a remote host with localhost as the user", "postgres://localhost@evil.com/db"],
  ])("rejects %s", (_label, value) => {
    expect(() => assertLocalDatabase({ env: { DATABASE_URL: value }, envFiles: missingFile() })).toThrow(
      /DATABASE_URL/
    );
  });

  it("refuses a value it cannot parse instead of assuming it is local", () => {
    expect(() => assertLocalDatabase({ env: { DATABASE_URL: "not a url" }, envFiles: missingFile() })).toThrow(
      /DATABASE_URL/
    );
  });
});

describe("tests/setup-env.js", () => {
  const original = process.env.DATABASE_URL;

  afterEach(() => {
    if (original === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = original;
  });

  it("runs the guard, so every test file is refused when the environment names a remote database", () => {
    process.env.DATABASE_URL = REMOTE;

    jest.isolateModules(() => {
      expect(() => require("./setup-env")).toThrow(/DATABASE_URL/);
    });
  });
});

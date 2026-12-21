// backend/tests/guardLocalDatabase.js
//
// Refuses to start a test run when a database URL points anywhere but this machine.
//
// models/index.js calls dotenv.config() and prefers DATABASE_URL / DB_DATABASE_URL over the
// individual DB_* variables. A developer's .env can hold the production URL, so any suite that
// loads the real models would run sync() and destroy() against it. Failing loudly is deliberate:
// silently clearing the variables would hide the misconfiguration.
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

const URL_VARS = ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "DB_DATABASE_URL"];
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

// dotenv reads <cwd>/.env; backend/.env is checked as well in case jest starts elsewhere.
const DEFAULT_ENV_FILES = [...new Set([path.resolve(process.cwd(), ".env"), path.resolve(__dirname, "..", ".env")])];

function readEnvFile(file) {
  try {
    return dotenv.parse(fs.readFileSync(file));
  } catch (err) {
    if (err.code === "ENOENT") return {};
    throw err;
  }
}

function isLocalUrl(value) {
  try {
    return LOCAL_HOSTS.has(new URL(value).hostname);
  } catch {
    return false;
  }
}

// dotenv never overrides a variable that is already set, so the environment wins over the files.
function valuesFor(name, env, fileValues) {
  if (Object.prototype.hasOwnProperty.call(env, name)) {
    return [{ source: "environment", value: env[name] }];
  }
  return fileValues.filter((file) => name in file).map((file) => ({ source: ".env file", value: file[name] }));
}

function assertLocalDatabase({ env = process.env, envFiles = DEFAULT_ENV_FILES } = {}) {
  const fileValues = envFiles.map(readEnvFile);

  const offenders = [];
  for (const name of URL_VARS) {
    for (const { source, value } of valuesFor(name, env, fileValues)) {
      if (value && value.trim() && !isLocalUrl(value.trim())) offenders.push(`${name} (${source})`);
    }
  }

  if (offenders.length > 0) {
    throw new Error(
      `Refusing to run the tests: ${offenders.join(", ")} must point to localhost or 127.0.0.1. ` +
        "A suite that loads the real models would run sync() and destroy() against that database. " +
        "Remove the variable from your environment and your .env file."
    );
  }
}

module.exports = { assertLocalDatabase };

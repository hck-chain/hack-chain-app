// closeRedis() exists so the shared ioredis client does not keep the jest
// process (or a graceful shutdown) alive after its work is done.

const mockClients = [];

jest.mock("ioredis", () =>
  jest.fn().mockImplementation(() => {
    const handlers = {};
    const client = {
      status: "ready",
      on: jest.fn((event, fn) => { handlers[event] = fn; return client; }),
      quit: jest.fn().mockResolvedValue("OK"),
      disconnect: jest.fn(),
      handlers,
    };
    mockClients.push(client);
    return client;
  }),
);

describe("services/redis closeRedis", () => {
  let redisService;
  // CI sets REDIS_URL for the whole run, so it must be put back, not deleted.
  const originalRedisUrl = process.env.REDIS_URL;

  beforeEach(() => {
    jest.resetModules();
    mockClients.length = 0;
    process.env.REDIS_URL = "redis://localhost:6379";
    redisService = require("../redis");
  });

  afterEach(() => {
    if (originalRedisUrl === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = originalRedisUrl;
  });

  test("is a no-op when no client was ever created", async () => {
    await expect(redisService.closeRedis()).resolves.toBeUndefined();
    expect(mockClients).toHaveLength(0);
  });

  test("quits the shared client and reports unhealthy", async () => {
    redisService.getRedis();
    mockClients[0].handlers.ready();
    expect(redisService.isRedisHealthy()).toBe(true);

    await redisService.closeRedis();

    expect(mockClients[0].quit).toHaveBeenCalledTimes(1);
    expect(redisService.isRedisHealthy()).toBe(false);
  });

  test("a later getRedis() builds a fresh client instead of reusing the closed one", async () => {
    const first = redisService.getRedis();
    await redisService.closeRedis();
    const second = redisService.getRedis();

    expect(second).not.toBe(first);
    expect(mockClients).toHaveLength(2);
  });

  test("falls back to disconnect() when quit() fails, and still clears the client", async () => {
    redisService.getRedis();
    mockClients[0].quit.mockRejectedValueOnce(new Error("Connection is closed."));

    await expect(redisService.closeRedis()).resolves.toBeUndefined();

    expect(mockClients[0].disconnect).toHaveBeenCalledTimes(1);
    redisService.getRedis();
    expect(mockClients).toHaveLength(2);
  });

  test("disconnects instead of quitting when the client is not ready (quit would wait on the offline queue)", async () => {
    redisService.getRedis();
    mockClients[0].status = "reconnecting";

    await redisService.closeRedis();

    expect(mockClients[0].disconnect).toHaveBeenCalledTimes(1);
    expect(mockClients[0].quit).not.toHaveBeenCalled();
  });

  test("calling it twice does not quit the same client twice", async () => {
    redisService.getRedis();
    await redisService.closeRedis();
    await redisService.closeRedis();

    expect(mockClients[0].quit).toHaveBeenCalledTimes(1);
  });
});

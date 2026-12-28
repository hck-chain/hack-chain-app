// backend/tests/teardown-redis.js
//
// Jest setupFilesAfterEnv entry — registers an afterAll in EVERY test file.
//
// Why: with REDIS_URL set (CI does), loading a router builds a RedisStore whose
// init() calls getRedis(), which opens a real ioredis socket nothing closes. That
// open handle kept `jest --detectOpenHandles` (no --forceExit) from ever exiting,
// so the CI job ran until GitHub cancelled it.
//
// It must run inside the test file's own module registry: that is the one that
// holds the client. Files that mock services/redis with a factory have no
// closeRedis, so they are skipped.

afterAll(async () => {
  const redisService = require("../services/redis");
  if (typeof redisService.closeRedis === "function") {
    await redisService.closeRedis();
  }
});

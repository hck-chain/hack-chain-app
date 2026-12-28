const Redis = require("ioredis");

let client;
let healthy = false;

function getRedis() {
  if (!client) {
    if (!process.env.REDIS_URL) {
      throw new Error("REDIS_URL environment variable is not set");
    }
    client = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: false,
    });

    client.on("ready", () => { healthy = true; });
    client.on("error", (err) => {
      healthy = false;
      console.error("Redis error:", err.message);
    });
    client.on("close", () => { healthy = false; });
  }
  return client;
}

function isRedisHealthy() {
  return healthy;
}

// Releases the shared client so the process can exit. Clearing the reference
// first makes concurrent or repeated calls safe, and the next getRedis() builds
// a fresh client instead of reusing a closed one.
async function closeRedis() {
  if (!client) return;
  const closing = client;
  client = undefined;
  healthy = false;
  // quit() queues behind pending commands while Redis is unreachable and would never settle.
  if (closing.status !== "ready") {
    closing.disconnect();
    return;
  }
  try {
    await closing.quit();
  } catch {
    closing.disconnect();
  }
}

const SESSION_PREFIX = "session:";

function sessionKey(walletAddress) {
  return `${SESSION_PREFIX}${walletAddress.toLowerCase()}`;
}

async function cacheSession(walletAddress, ttlSeconds) {
  await getRedis().set(sessionKey(walletAddress), "1", "EX", ttlSeconds);
}

async function sessionExists(walletAddress) {
  const result = await getRedis().get(sessionKey(walletAddress));
  return result !== null;
}

async function deleteSession(walletAddress) {
  await getRedis().del(sessionKey(walletAddress));
}

module.exports = { getRedis, closeRedis, isRedisHealthy, cacheSession, sessionExists, deleteSession };

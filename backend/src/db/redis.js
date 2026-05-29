const { createClient } = require("redis");
const config = require("../config");

const redisClient = createClient({
  url: config.redisUrl
});

redisClient.on("error", (error) => {
  console.error("Redis error:", error.message);
});

async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
}

async function checkRedis() {
  if (!redisClient.isOpen) {
    throw new Error("Redis is not connected");
  }

  await redisClient.ping();
  return true;
}

async function closeRedis() {
  if (redisClient.isOpen) {
    await redisClient.quit();
  }
}

module.exports = {
  redisClient,
  connectRedis,
  checkRedis,
  closeRedis
};


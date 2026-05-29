const { redisClient } = require("../db/redis");

function cacheMiddleware(keyBuilder, ttlSeconds) {
  return async (req, res, next) => {
    try {
      const key = keyBuilder(req);
      const cached = await redisClient.get(key);

      if (cached) {
        return res.json({
          source: "cache",
          data: JSON.parse(cached)
        });
      }

      req.cache = { key, ttlSeconds };
      return next();
    } catch (error) {
      console.error("Cache read error:", error.message);
      return next();
    }
  };
}

async function saveToCache(cache, data) {
  if (!cache || !cache.key) {
    return;
  }

  try {
    await redisClient.set(cache.key, JSON.stringify(data), {
      EX: cache.ttlSeconds
    });
  } catch (error) {
    console.error("Cache save error:", error.message);
  }
}

async function invalidateKeys(keys) {
  const normalizedKeys = keys.filter(Boolean);
  if (!normalizedKeys.length) {
    return;
  }

  try {
    await redisClient.del(normalizedKeys);
  } catch (error) {
    console.error("Cache invalidate error:", error.message);
  }
}

module.exports = {
  cacheMiddleware,
  saveToCache,
  invalidateKeys
};


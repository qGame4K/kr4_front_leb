function readInt(name, fallback) {
  const value = Number.parseInt(process.env[name] || "", 10);
  return Number.isFinite(value) ? value : fallback;
}

module.exports = {
  port: readInt("PORT", 3000),
  serverId: process.env.SERVER_ID || `backend-${process.pid}`,
  postgresUrl: process.env.POSTGRES_URL || "postgres://app:app_password@localhost:5432/kr4_db",
  mongoUrl: process.env.MONGO_URL || "mongodb://root:root_password@localhost:27017/kr4_mongo?authSource=admin",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  cacheTtl: {
    users: 60,
    products: 600
  }
};


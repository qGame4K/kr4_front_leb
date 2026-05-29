const express = require("express");
const config = require("../config");
const { checkPostgres } = require("../db/postgres");
const { checkMongo } = require("../db/mongo");
const { checkRedis } = require("../db/redis");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    message: "Load balanced API is running",
    server: config.serverId,
    port: config.port,
    timestamp: new Date().toISOString()
  });
});

router.get("/health", async (req, res) => {
  const checks = {};

  await Promise.all([
    checkPostgres()
      .then(() => {
        checks.postgres = "ok";
      })
      .catch((error) => {
        checks.postgres = error.message;
      }),
    checkMongo()
      .then(() => {
        checks.mongo = "ok";
      })
      .catch((error) => {
        checks.mongo = error.message;
      }),
    checkRedis()
      .then(() => {
        checks.redis = "ok";
      })
      .catch((error) => {
        checks.redis = error.message;
      })
  ]);

  const healthy = Object.values(checks).every((value) => value === "ok");

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    server: config.serverId,
    checks
  });
});

module.exports = router;


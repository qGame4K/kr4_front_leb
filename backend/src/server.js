const app = require("./app");
const config = require("./config");
const { initPostgres, closePostgres } = require("./db/postgres");
const { connectMongo, closeMongo } = require("./db/mongo");
const { connectRedis, closeRedis } = require("./db/redis");

let server;

async function start() {
  await initPostgres();
  await connectMongo();
  await connectRedis();

  server = app.listen(config.port, "0.0.0.0", () => {
    console.log(`${config.serverId} started on port ${config.port}`);
  });
}

async function shutdown() {
  if (server) {
    server.close();
  }

  await Promise.allSettled([closePostgres(), closeMongo(), closeRedis()]);
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

start().catch((error) => {
  console.error("Application failed to start:", error);
  process.exit(1);
});


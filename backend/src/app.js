const express = require("express");
const config = require("./config");
const healthRouter = require("./routes/health");
const usersRouter = require("./routes/users");
const mongoUsersRouter = require("./routes/mongoUsers");
const productsRouter = require("./routes/products");

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("X-Backend-Server", config.serverId);
  next();
});

app.use("/", healthRouter);
app.use("/api/users", usersRouter);
app.use("/api/mongo-users", mongoUsersRouter);
app.use("/api/products", productsRouter);

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

app.use((error, req, res, next) => {
  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    error: error.message || "Internal server error"
  });
});

module.exports = app;


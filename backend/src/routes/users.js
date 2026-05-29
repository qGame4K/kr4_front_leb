const express = require("express");
const config = require("../config");
const { pool, unixNow, mapUser } = require("../db/postgres");
const { cacheMiddleware, invalidateKeys, saveToCache } = require("../middleware/cache");
const { HttpError, parseId, validateUserCreate, validateUserPatch } = require("../utils/validation");

const router = express.Router();

const userFields = "id, first_name, last_name, age, created_at, updated_at";

router.post("/", async (req, res, next) => {
  try {
    const data = validateUserCreate(req.body);
    const now = unixNow();
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, age, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $4)
       RETURNING ${userFields}`,
      [data.first_name, data.last_name, data.age, now]
    );

    await invalidateKeys(["users:all"]);
    res.status(201).json(mapUser(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.get(
  "/",
  cacheMiddleware(() => "users:all", config.cacheTtl.users),
  async (req, res, next) => {
    try {
      const result = await pool.query(`SELECT ${userFields} FROM users ORDER BY id`);
      const data = result.rows.map(mapUser);

      await saveToCache(req.cache, data);
      res.json({
        source: "server",
        data
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/:id",
  cacheMiddleware((req) => `users:${req.params.id}`, config.cacheTtl.users),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const result = await pool.query(`SELECT ${userFields} FROM users WHERE id = $1`, [id]);

      if (!result.rows.length) {
        throw new HttpError(404, "User not found");
      }

      const data = mapUser(result.rows[0]);
      await saveToCache(req.cache, data);

      res.json({
        source: "server",
        data
      });
    } catch (error) {
      next(error);
    }
  }
);

router.patch("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const data = validateUserPatch(req.body);
    const values = [];
    const setters = [];

    for (const [field, value] of Object.entries(data)) {
      values.push(value);
      setters.push(`${field} = $${values.length}`);
    }

    values.push(unixNow());
    setters.push(`updated_at = $${values.length}`);
    values.push(id);

    const result = await pool.query(
      `UPDATE users SET ${setters.join(", ")}
       WHERE id = $${values.length}
       RETURNING ${userFields}`,
      values
    );

    if (!result.rows.length) {
      throw new HttpError(404, "User not found");
    }

    await invalidateKeys(["users:all", `users:${id}`]);
    res.json(mapUser(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const result = await pool.query(`DELETE FROM users WHERE id = $1 RETURNING ${userFields}`, [id]);

    if (!result.rows.length) {
      throw new HttpError(404, "User not found");
    }

    await invalidateKeys(["users:all", `users:${id}`]);
    res.json({
      message: "User deleted",
      data: mapUser(result.rows[0])
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


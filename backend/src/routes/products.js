const express = require("express");
const config = require("../config");
const { pool, unixNow, mapProduct } = require("../db/postgres");
const { cacheMiddleware, invalidateKeys, saveToCache } = require("../middleware/cache");
const { HttpError, parseId, validateProductCreate, validateProductPatch } = require("../utils/validation");

const router = express.Router();

const productFields = "id, name, price, description, created_at, updated_at";

router.post("/", async (req, res, next) => {
  try {
    const data = validateProductCreate(req.body);
    const now = unixNow();
    const result = await pool.query(
      `INSERT INTO products (name, price, description, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $4)
       RETURNING ${productFields}`,
      [data.name, data.price, data.description, now]
    );

    await invalidateKeys(["products:all"]);
    res.status(201).json(mapProduct(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.get(
  "/",
  cacheMiddleware(() => "products:all", config.cacheTtl.products),
  async (req, res, next) => {
    try {
      const result = await pool.query(`SELECT ${productFields} FROM products ORDER BY id`);
      const data = result.rows.map(mapProduct);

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
  cacheMiddleware((req) => `products:${req.params.id}`, config.cacheTtl.products),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      const result = await pool.query(`SELECT ${productFields} FROM products WHERE id = $1`, [id]);

      if (!result.rows.length) {
        throw new HttpError(404, "Product not found");
      }

      const data = mapProduct(result.rows[0]);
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
    const data = validateProductPatch(req.body);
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
      `UPDATE products SET ${setters.join(", ")}
       WHERE id = $${values.length}
       RETURNING ${productFields}`,
      values
    );

    if (!result.rows.length) {
      throw new HttpError(404, "Product not found");
    }

    await invalidateKeys(["products:all", `products:${id}`]);
    res.json(mapProduct(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const result = await pool.query(`DELETE FROM products WHERE id = $1 RETURNING ${productFields}`, [id]);

    if (!result.rows.length) {
      throw new HttpError(404, "Product not found");
    }

    await invalidateKeys(["products:all", `products:${id}`]);
    res.json({
      message: "Product deleted",
      data: mapProduct(result.rows[0])
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;


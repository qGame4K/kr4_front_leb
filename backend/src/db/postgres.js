const { Pool } = require("pg");
const config = require("../config");

const pool = new Pool({
  connectionString: config.postgresUrl
});

function unixNow() {
  return Math.floor(Date.now() / 1000);
}

function mapUser(row) {
  return {
    id: Number(row.id),
    first_name: row.first_name,
    last_name: row.last_name,
    age: Number(row.age),
    created_at: Number(row.created_at),
    updated_at: Number(row.updated_at)
  };
}

function mapProduct(row) {
  return {
    id: Number(row.id),
    name: row.name,
    price: Number(row.price),
    description: row.description,
    created_at: Number(row.created_at),
    updated_at: Number(row.updated_at)
  };
}

async function initPostgres() {
  const client = await pool.connect();
  const lockId = 4172404;

  try {
    await client.query("SELECT pg_advisory_lock($1)", [lockId]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        age INTEGER NOT NULL CHECK (age >= 0),
        created_at BIGINT NOT NULL DEFAULT FLOOR(EXTRACT(EPOCH FROM NOW()))::BIGINT,
        updated_at BIGINT NOT NULL DEFAULT FLOOR(EXTRACT(EPOCH FROM NOW()))::BIGINT
      );

      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
        description TEXT NOT NULL DEFAULT '',
        created_at BIGINT NOT NULL DEFAULT FLOOR(EXTRACT(EPOCH FROM NOW()))::BIGINT,
        updated_at BIGINT NOT NULL DEFAULT FLOOR(EXTRACT(EPOCH FROM NOW()))::BIGINT
      );

      CREATE INDEX IF NOT EXISTS idx_users_last_name ON users(last_name);
      CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
    `);
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [lockId]).catch(() => {});
    client.release();
  }
}

async function checkPostgres() {
  await pool.query("SELECT 1");
  return true;
}

async function closePostgres() {
  await pool.end();
}

module.exports = {
  pool,
  unixNow,
  mapUser,
  mapProduct,
  initPostgres,
  checkPostgres,
  closePostgres
};

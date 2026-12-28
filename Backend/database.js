const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dataDirectory = process.env.DB_DIR || __dirname;

const db = new sqlite3.Database(
  path.join(dataDirectory, "ecommerce.db"),
  (err) => {
    if (err) {
      console.error("Database connection failed:", err.message);
    } else {
      console.log("SQLite database connected successfully");
    }
  }
);

db.run(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL
  )
`);

module.exports = db;
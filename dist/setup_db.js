"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const db = new better_sqlite3_1.default(path_1.default.join(__dirname, "../sample.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY,
    name TEXT,
    department TEXT,
    salary REAL
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT,
    category TEXT,
    price REAL,
    stock INTEGER
  );

  INSERT OR IGNORE INTO employees VALUES
    (1, 'Alice Johnson', 'Engineering', 95000),
    (2, 'Bob Smith', 'Marketing', 72000),
    (3, 'Carol White', 'Engineering', 105000),
    (4, 'David Brown', 'HR', 68000),
    (5, 'Eve Davis', 'Engineering', 98000);

  INSERT OR IGNORE INTO products VALUES
    (1, 'Laptop Pro', 'Electronics', 1299.99, 45),
    (2, 'Wireless Mouse', 'Electronics', 29.99, 200),
    (3, 'Standing Desk', 'Furniture', 499.99, 30),
    (4, 'Notebook Set', 'Stationery', 12.99, 500),
    (5, 'Coffee Maker', 'Appliances', 89.99, 75);
`);
db.close();
console.log("sample.db created with employees and products tables.");

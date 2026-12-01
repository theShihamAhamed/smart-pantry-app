#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { neon } = require("@neondatabase/serverless");

// Load the project root .env without overwriting variables provided by the shell.
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const match = line.match(
      /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)?\s*$/,
    );
    if (!match || process.env[match[1]] !== undefined) continue;

    let value = (match[2] || "").trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "");
    }

    process.env[match[1]] = value;
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

const groceries = [
  {
    id: "seed-apples",
    name: "Apples",
    category: "Produce",
    quantity: 6,
    purchased: false,
    priority: "high",
  },
  {
    id: "seed-bananas",
    name: "Bananas",
    category: "Produce",
    quantity: 5,
    purchased: false,
    priority: "medium",
  },
  {
    id: "seed-spinach",
    name: "Spinach",
    category: "Produce",
    quantity: 2,
    purchased: true,
    priority: "medium",
  },
  {
    id: "seed-carrots",
    name: "Carrots",
    category: "Produce",
    quantity: 1,
    purchased: false,
    priority: "low",
  },
  {
    id: "seed-milk",
    name: "Milk",
    category: "Dairy",
    quantity: 2,
    purchased: false,
    priority: "high",
  },
  {
    id: "seed-eggs",
    name: "Eggs",
    category: "Dairy",
    quantity: 12,
    purchased: true,
    priority: "medium",
  },
  {
    id: "seed-cheddar",
    name: "Cheddar cheese",
    category: "Dairy",
    quantity: 1,
    purchased: false,
    priority: "low",
  },
  {
    id: "seed-chicken",
    name: "Chicken breast",
    category: "Meat & seafood",
    quantity: 2,
    purchased: false,
    priority: "high",
  },
  {
    id: "seed-rice",
    name: "Rice",
    category: "Grains",
    quantity: 1,
    purchased: true,
    priority: "medium",
  },
  {
    id: "seed-pasta",
    name: "Pasta",
    category: "Grains",
    quantity: 3,
    purchased: false,
    priority: "low",
  },
  {
    id: "seed-bread",
    name: "Whole wheat bread",
    category: "Bakery",
    quantity: 1,
    purchased: false,
    priority: "medium",
  },
  {
    id: "seed-beans",
    name: "Black beans",
    category: "Canned goods",
    quantity: 4,
    purchased: true,
    priority: "low",
  },
  {
    id: "seed-tomatoes",
    name: "Canned tomatoes",
    category: "Canned goods",
    quantity: 2,
    purchased: false,
    priority: "medium",
  },
  {
    id: "seed-olive-oil",
    name: "Olive oil",
    category: "Pantry",
    quantity: 1,
    purchased: false,
    priority: "low",
  },
  {
    id: "seed-coffee",
    name: "Coffee",
    category: "Beverages",
    quantity: 1,
    purchased: true,
    priority: "medium",
  },
];

async function seedGroceries() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is missing. Set it in the project .env file or your shell.",
    );
  }

  const sql = neon(databaseUrl);
  const values = [];
  const placeholders = groceries.map((item, index) => {
    const offset = index * 7;
    values.push(
      item.id,
      item.name,
      item.category,
      item.quantity,
      item.purchased,
      item.priority,
      Date.now(),
    );
    return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7})`;
  });

  await sql.query(
    `INSERT INTO grocery_items (id, name, category, quantity, purchased, priority, updated_at)\n` +
      `VALUES ${placeholders.join(",\n")}\n` +
      `ON CONFLICT (id) DO UPDATE SET\n` +
      `  name = EXCLUDED.name,\n` +
      `  category = EXCLUDED.category,\n` +
      `  quantity = EXCLUDED.quantity,\n` +
      `  purchased = EXCLUDED.purchased,\n` +
      `  priority = EXCLUDED.priority,\n` +
      `  updated_at = EXCLUDED.updated_at`,
    values,
  );

  console.log(`Seeded ${groceries.length} grocery items into grocery_items.`);
}

seedGroceries().catch((error) => {
  console.error("Failed to seed grocery items:", error.message);
  process.exitCode = 1;
});

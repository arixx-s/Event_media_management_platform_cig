const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const source = path.join(root, "backend", "data", "seedData.json");
const target = path.join(root, "backend", "data", "database.json");

fs.copyFileSync(source, target);
console.log("Demo database reset at backend/data/database.json");

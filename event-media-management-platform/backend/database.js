const fs = require("fs");
const path = require("path");

const dataFolder = path.join(__dirname, "data");
const databasePath = path.join(dataFolder, "database.json");
const seedPath = path.join(dataFolder, "seedData.json");

function ensureDatabase() {
  if (!fs.existsSync(databasePath)) {
    fs.copyFileSync(seedPath, databasePath);
  }
}

function readDatabase() {
  ensureDatabase();
  return JSON.parse(fs.readFileSync(databasePath, "utf8"));
}

function writeDatabase(data) {
  ensureDatabase();
  fs.writeFileSync(databasePath, JSON.stringify(data, null, 2));
}

function updateDatabase(mutator) {
  const data = readDatabase();
  const result = mutator(data);
  writeDatabase(data);
  return result;
}

module.exports = {
  readDatabase,
  updateDatabase
};

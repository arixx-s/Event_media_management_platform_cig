const fs = require("fs");
const path = require("path");

const uploadFolder = path.join(__dirname, "..", "storage", "uploads");

function saveMediaFile(file) {
  fs.mkdirSync(uploadFolder, { recursive: true });
  const extension = extensionFor(file.type, file.name);
  const safeName = `${Date.now()}-${slug(file.name || "media")}${extension}`;
  const targetPath = path.join(uploadFolder, safeName);
  const base64 = file.dataUrl.split(",")[1] || "";
  fs.writeFileSync(targetPath, Buffer.from(base64, "base64"));

  return {
    storageProvider: process.env.AWS_S3_BUCKET ? "AWS S3 ready adapter" : "Local demo storage",
    storageKey: safeName,
    publicUrl: `/uploads/${safeName}`
  };
}

function extensionFor(type = "", name = "") {
  const existing = path.extname(name);
  if (existing) return existing.toLowerCase();
  if (type.includes("png")) return ".png";
  if (type.includes("jpeg") || type.includes("jpg")) return ".jpg";
  if (type.includes("webp")) return ".webp";
  if (type.includes("video")) return ".mp4";
  return ".bin";
}

function slug(value) {
  return value
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "media";
}

module.exports = {
  saveMediaFile
};

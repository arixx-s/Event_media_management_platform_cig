const keywordTags = [
  ["mountain", "mountains"],
  ["hill", "mountains"],
  ["beach", "beaches"],
  ["football", "sports"],
  ["basketball", "sports"],
  ["race", "sports"],
  ["stage", "stage"],
  ["dance", "dance"],
  ["crowd", "crowd"],
  ["workshop", "workshop"],
  ["trip", "trip"],
  ["party", "party"],
  ["camp", "campus"],
  ["sunrise", "sunrise"]
];

function generateSmartTags(fileName = "", event = {}) {
  const source = `${fileName} ${event.name || ""} ${event.category || ""} ${event.description || ""}`.toLowerCase();
  const tags = new Set(["event-media"]);

  keywordTags.forEach(([keyword, tag]) => {
    if (source.includes(keyword)) tags.add(tag);
  });

  if (event.category) tags.add(event.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  return [...tags].slice(0, 8);
}

function findFaceMatches(selfieSignature = "", mediaList = []) {
  const normalized = selfieSignature.toLowerCase();
  return mediaList.filter((item) => {
    const haystack = `${item.title} ${item.tags.join(" ")} ${item.taggedUsers.join(" ")}`.toLowerCase();
    return haystack.includes(normalized) || item.taggedUsers.includes(selfieSignature);
  });
}

module.exports = {
  generateSmartTags,
  findFaceMatches
};

const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");
const { readDatabase, updateDatabase } = require("./database");
const { saveMediaFile } = require("./cloudStorage");
const { generateSmartTags, findFaceMatches } = require("./aiHelpers");

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
const publicFolder = path.join(__dirname, "..", "frontend");
const storageFolder = path.join(__dirname, "..", "storage");
const clients = new Set();

const rolePermissions = {
  Admin: ["public", "private", "write"],
  Photographer: ["public", "private", "write"],
  "Club Member": ["public", "private"],
  Viewer: ["public"]
};

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (url.pathname.startsWith("/api/")) {
      await handleApi(request, response, url);
      return;
    }

    if (url.pathname === "/events") {
      serveFile(response, path.join(publicFolder, "index.html"));
      return;
    }

    serveStatic(response, url.pathname);
  } catch (error) {
    sendJson(response, 500, { error: error.message });
  }
});

async function handleApi(request, response, url) {
  if (request.method === "GET" && url.pathname === "/api/health") {
    sendJson(response, 200, { status: "ok", service: "Event Media Platform" });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/users") {
    sendJson(response, 200, readDatabase().users);
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/events") {
    const sortBy = url.searchParams.get("sortBy") || "date";
    const data = readDatabase();
    const events = [...data.events].sort((a, b) => String(a[sortBy]).localeCompare(String(b[sortBy])));
    sendJson(response, 200, events);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/events") {
    const body = await readBody(request);
    const created = updateDatabase((data) => {
      const event = {
        id: `event-${Date.now()}`,
        name: body.name,
        date: body.date,
        category: body.category,
        description: body.description,
        visibility: body.visibility || "Public",
        createdBy: body.userId || "user-admin"
      };
      data.events.push(event);
      return event;
    });
    sendJson(response, 201, created);
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/media") {
    const data = readDatabase();
    const user = currentUser(url, data);
    const search = (url.searchParams.get("search") || "").toLowerCase();
    const eventId = url.searchParams.get("eventId");
    const media = data.media
      .filter((item) => canView(item, user))
      .filter((item) => !eventId || item.eventId === eventId)
      .filter((item) => {
        if (!search) return true;
        const event = data.events.find((entry) => entry.id === item.eventId);
        const uploader = data.users.find((entry) => entry.id === item.uploadedBy);
        const haystack = `${item.title} ${item.tags.join(" ")} ${event?.name || ""} ${uploader?.name || ""} ${item.uploadedAt}`.toLowerCase();
        return haystack.includes(search);
      })
      .map((item) => enrichMedia(item, data));
    sendJson(response, 200, media);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/media") {
    const body = await readBody(request, "12mb");
    const created = updateDatabase((data) => {
      const user = data.users.find((entry) => entry.id === body.userId) || data.users[0];
      if (!rolePermissions[user.role].includes("write")) {
        throw new Error("Only admins and photographers can upload media.");
      }
      const event = data.events.find((entry) => entry.id === body.eventId);
      const saved = saveMediaFile(body.file);
      const media = {
        id: `media-${Date.now()}`,
        eventId: body.eventId,
        uploadedBy: user.id,
        title: body.title || body.file.name,
        type: body.file.type.startsWith("video") ? "video" : "image",
        url: saved.publicUrl,
        visibility: body.visibility || event?.visibility || "Public",
        tags: generateSmartTags(body.file.name, event),
        uploadedAt: new Date().toISOString(),
        likedBy: [],
        favouritedBy: [],
        comments: [],
        taggedUsers: body.taggedUsers || []
      };
      data.media.unshift(media);
      notify(data, user.id, `${user.name} uploaded ${media.title}`);
      return enrichMedia(media, data);
    });
    sendJson(response, 201, created);
    return;
  }

  const mediaAction = url.pathname.match(/^\/api\/media\/([^/]+)\/(like|favourite|comment|tag)$/);
  if (request.method === "POST" && mediaAction) {
    const [, mediaId, action] = mediaAction;
    const body = await readBody(request);
    const result = updateDatabase((data) => {
      const media = data.media.find((entry) => entry.id === mediaId);
      const user = data.users.find((entry) => entry.id === body.userId) || data.users[0];
      if (!media) throw new Error("Media not found.");

      if (action === "like") toggle(media.likedBy, user.id);
      if (action === "favourite") toggle(media.favouritedBy, user.id);
      if (action === "comment" && body.text) {
        media.comments.push({ id: `comment-${Date.now()}`, userId: user.id, text: body.text, createdAt: new Date().toISOString() });
      }
      if (action === "tag" && body.taggedUserId && !media.taggedUsers.includes(body.taggedUserId)) {
        media.taggedUsers.push(body.taggedUserId);
      }

      const owner = data.users.find((entry) => entry.id === media.uploadedBy);
      if (owner && owner.id !== user.id) notify(data, owner.id, `${user.name} ${pastTense(action)} ${media.title}`);
      return enrichMedia(media, data);
    });
    sendJson(response, 200, result);
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/face-search") {
    const body = await readBody(request);
    const data = readDatabase();
    const user = currentUser(url, data);
    const visibleMedia = data.media.filter((item) => canView(item, user));
    const matches = findFaceMatches(body.selfieSignature || user.id, visibleMedia).map((item) => enrichMedia(item, data));
    sendJson(response, 200, matches);
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/notifications") {
    const data = readDatabase();
    const user = currentUser(url, data);
    sendJson(response, 200, data.notifications.filter((item) => item.userId === user.id));
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/notifications/stream") {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive"
    });
    clients.add(response);
    request.on("close", () => clients.delete(response));
    return;
  }

  sendJson(response, 404, { error: "Route not found" });
}

function enrichMedia(item, data) {
  return {
    ...item,
    event: data.events.find((event) => event.id === item.eventId),
    uploader: data.users.find((user) => user.id === item.uploadedBy),
    taggedUserNames: item.taggedUsers.map((id) => data.users.find((user) => user.id === id)?.name).filter(Boolean)
  };
}

function canView(item, user) {
  const permissions = rolePermissions[user.role] || rolePermissions.Viewer;
  return item.visibility === "Public" || permissions.includes("private");
}

function currentUser(url, data) {
  const userId = url.searchParams.get("userId") || "user-admin";
  return data.users.find((user) => user.id === userId) || data.users[0];
}

function notify(data, userId, message) {
  const notification = {
    id: `note-${Date.now()}`,
    userId,
    message,
    createdAt: new Date().toISOString(),
    read: false
  };
  data.notifications.unshift(notification);
  for (const client of clients) {
    client.write(`data: ${JSON.stringify(notification)}\n\n`);
  }
}

function pastTense(action) {
  return {
    like: "liked",
    favourite: "favourited",
    comment: "commented on",
    tag: "tagged someone in"
  }[action] || action;
}

function toggle(list, value) {
  const index = list.indexOf(value);
  if (index >= 0) list.splice(index, 1);
  else list.push(value);
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

function serveStatic(response, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  const base = cleanPath.startsWith("/uploads/") ? storageFolder : publicFolder;
  const filePath = path.normalize(path.join(base, cleanPath));
  if (!filePath.startsWith(base)) {
    sendJson(response, 403, { error: "Forbidden" });
    return;
  }
  serveFile(response, filePath);
}

function serveFile(response, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    sendJson(response, 404, { error: "File not found" });
    return;
  }
  const extension = path.extname(filePath).toLowerCase();
  const types = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".mp4": "video/mp4"
  };
  response.writeHead(200, { "Content-Type": types[extension] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(response);
}

server.listen(port, host, () => {
  console.log(`Event Media Platform running at http://${host}:${port}`);
});

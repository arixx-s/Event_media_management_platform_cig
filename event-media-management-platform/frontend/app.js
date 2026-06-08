const state = {
  users: [],
  events: [],
  media: [],
  selectedEventId: "",
  selectedUserId: "user-admin",
  pendingFiles: [],
  commentMediaId: ""
};

const elements = {
  userSelect: document.querySelector("#userSelect"),
  sortEvents: document.querySelector("#sortEvents"),
  eventList: document.querySelector("#eventList"),
  uploadEventSelect: document.querySelector("#uploadEventSelect"),
  eventForm: document.querySelector("#eventForm"),
  uploadForm: document.querySelector("#uploadForm"),
  mediaFiles: document.querySelector("#mediaFiles"),
  previewList: document.querySelector("#previewList"),
  searchInput: document.querySelector("#searchInput"),
  gallery: document.querySelector("#gallery"),
  resultCount: document.querySelector("#resultCount"),
  notifications: document.querySelector("#notifications"),
  faceMatches: document.querySelector("#faceMatches"),
  faceSearchButton: document.querySelector("#faceSearchButton"),
  dropZone: document.querySelector("#dropZone"),
  commentDialog: document.querySelector("#commentDialog"),
  commentText: document.querySelector("#commentText"),
  saveComment: document.querySelector("#saveComment")
};

start();

async function start() {
  await loadUsers();
  await loadEvents();
  await loadMedia();
  await loadNotifications();
  bindEvents();
  connectNotifications();
}

function bindEvents() {
  elements.userSelect.addEventListener("change", async () => {
    state.selectedUserId = elements.userSelect.value;
    await loadMedia();
    await loadNotifications();
  });

  elements.sortEvents.addEventListener("change", loadEvents);
  elements.searchInput.addEventListener("input", debounce(loadMedia, 250));

  elements.eventForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/api/events", {
      method: "POST",
      body: {
        userId: state.selectedUserId,
        name: form.get("name"),
        date: form.get("date"),
        category: form.get("category"),
        description: form.get("description"),
        visibility: form.get("visibility")
      }
    });
    event.currentTarget.reset();
    await loadEvents();
  });

  elements.mediaFiles.addEventListener("change", () => {
    state.pendingFiles = [...elements.mediaFiles.files];
    renderPreviews();
  });

  elements.dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    elements.dropZone.classList.add("dragging");
  });

  elements.dropZone.addEventListener("dragleave", () => elements.dropZone.classList.remove("dragging"));

  elements.dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    elements.dropZone.classList.remove("dragging");
    state.pendingFiles = [...event.dataTransfer.files];
    renderPreviews();
  });

  elements.uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    for (const file of state.pendingFiles) {
      await api("/api/media", {
        method: "POST",
        body: {
          userId: state.selectedUserId,
          eventId: form.get("eventId"),
          visibility: form.get("visibility"),
          title: file.name.replace(/\.[a-z0-9]+$/i, ""),
          file: await fileToData(file)
        }
      });
    }
    state.pendingFiles = [];
    elements.mediaFiles.value = "";
    renderPreviews();
    await loadMedia();
  });

  elements.faceSearchButton.addEventListener("click", findMyPhotos);

  elements.saveComment.addEventListener("click", async () => {
    if (!elements.commentText.value.trim()) return;
    await api(`/api/media/${state.commentMediaId}/comment`, {
      method: "POST",
      body: { userId: state.selectedUserId, text: elements.commentText.value.trim() }
    });
    elements.commentText.value = "";
    await loadMedia();
  });
}

async function loadUsers() {
  state.users = await api("/api/users");
  elements.userSelect.innerHTML = state.users
    .map((user) => `<option value="${user.id}">${user.name} (${user.role})</option>`)
    .join("");
  elements.userSelect.value = state.selectedUserId;
}

async function loadEvents() {
  state.events = await api(`/api/events?sortBy=${elements.sortEvents.value}`);
  if (!state.selectedEventId && state.events[0]) state.selectedEventId = state.events[0].id;
  renderEvents();
  renderEventOptions();
}

async function loadMedia() {
  const query = new URLSearchParams({
    userId: state.selectedUserId,
    search: elements.searchInput.value || ""
  });
  if (state.selectedEventId) query.set("eventId", state.selectedEventId);
  state.media = await api(`/api/media?${query.toString()}`);
  renderGallery();
}

async function loadNotifications() {
  const notes = await api(`/api/notifications?userId=${state.selectedUserId}`);
  elements.notifications.innerHTML = notes.length
    ? notes.map((note) => `<div class="notification">${escapeHtml(note.message)}</div>`).join("")
    : `<p class="small-text">No notifications yet.</p>`;
}

function renderEvents() {
  elements.eventList.innerHTML = state.events
    .map((event) => `
      <article class="event-item ${event.id === state.selectedEventId ? "active" : ""}" data-event-id="${event.id}">
        <h3>${escapeHtml(event.name)}</h3>
        <div class="meta-row">
          <span>${event.date}</span>
          <span>${escapeHtml(event.category)}</span>
          <span class="badge ${event.visibility === "Private" ? "private" : ""}">${event.visibility}</span>
        </div>
        <p>${escapeHtml(event.description)}</p>
      </article>
    `)
    .join("");

  elements.eventList.querySelectorAll(".event-item").forEach((item) => {
    item.addEventListener("click", async () => {
      state.selectedEventId = item.dataset.eventId;
      renderEvents();
      elements.uploadEventSelect.value = state.selectedEventId;
      await loadMedia();
    });
  });
}

function renderEventOptions() {
  elements.uploadEventSelect.innerHTML = state.events
    .map((event) => `<option value="${event.id}">${escapeHtml(event.name)}</option>`)
    .join("");
  elements.uploadEventSelect.value = state.selectedEventId;
}

function renderPreviews() {
  elements.previewList.innerHTML = "";
  for (const file of state.pendingFiles) {
    const url = URL.createObjectURL(file);
    const preview = document.createElement(file.type.startsWith("video") ? "video" : "img");
    preview.src = url;
    preview.controls = file.type.startsWith("video");
    elements.previewList.append(preview);
  }
}

function renderGallery() {
  elements.resultCount.textContent = `${state.media.length} item${state.media.length === 1 ? "" : "s"}`;
  elements.gallery.innerHTML = state.media.length
    ? state.media.map(mediaCard).join("")
    : `<p class="small-text">No media found for the current filter.</p>`;

  elements.gallery.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => handleMediaAction(button.dataset.mediaId, button.dataset.action));
  });
}

function mediaCard(item) {
  const mediaElement = item.type === "video"
    ? `<video src="${item.url}" controls></video>`
    : `<img src="${item.url}" alt="${escapeHtml(item.title)}" />`;
  return `
    <article class="media-card">
      ${mediaElement}
      <div class="media-body">
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <div class="meta-row">
            <span>${escapeHtml(item.event?.name || "Unknown event")}</span>
            <span>${new Date(item.uploadedAt).toLocaleDateString()}</span>
            <span>${escapeHtml(item.uploader?.name || "Unknown")}</span>
            <span class="badge ${item.visibility === "Private" ? "private" : ""}">${item.visibility}</span>
          </div>
        </div>
        <div class="tag-list">${item.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
        <div class="small-text">Tagged: ${item.taggedUserNames.length ? item.taggedUserNames.map(escapeHtml).join(", ") : "No one yet"}</div>
        <div class="card-actions">
          <button data-action="like" data-media-id="${item.id}">Like ${item.likedBy.length}</button>
          <button data-action="favourite" data-media-id="${item.id}">Favourite ${item.favouritedBy.length}</button>
          <button data-action="comment" data-media-id="${item.id}">Comment ${item.comments.length}</button>
          <button data-action="tag" data-media-id="${item.id}">Tag me</button>
          <button data-action="share" data-media-id="${item.id}">Share</button>
          <button data-action="download" data-media-id="${item.id}">Download</button>
        </div>
      </div>
    </article>
  `;
}

async function handleMediaAction(mediaId, action) {
  if (action === "download") {
    const item = state.media.find((entry) => entry.id === mediaId);
    await downloadWithWatermark(item);
    return;
  }

  if (action === "share") {
    const item = state.media.find((entry) => entry.id === mediaId);
    const shareUrl = `${window.location.origin}${item.url}`;
    await navigator.clipboard.writeText(shareUrl);
    return;
  }

  if (action === "comment") {
    state.commentMediaId = mediaId;
    elements.commentDialog.showModal();
    return;
  }

  const body = { userId: state.selectedUserId };
  if (action === "tag") body.taggedUserId = state.selectedUserId;
  await api(`/api/media/${mediaId}/${action}`, { method: "POST", body });
  await loadMedia();
}

async function findMyPhotos() {
  const matches = await api(`/api/face-search?userId=${state.selectedUserId}`, {
    method: "POST",
    body: { selfieSignature: state.selectedUserId }
  });
  elements.faceMatches.innerHTML = matches.length
    ? matches.map((item) => `<article class="mini-card"><img src="${item.url}" alt=""><strong>${escapeHtml(item.title)}</strong></article>`).join("")
    : `<p class="small-text">No personal matches found yet.</p>`;
}

async function downloadWithWatermark(item) {
  if (item.type !== "image") {
    window.open(item.url, "_blank");
    return;
  }
  const image = await loadImage(item.url);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0);
  context.fillStyle = "rgba(24, 33, 43, 0.62)";
  context.fillRect(0, canvas.height - 56, canvas.width, 56);
  context.fillStyle = "#ffffff";
  context.font = "22px system-ui";
  const user = state.users.find((entry) => entry.id === state.selectedUserId);
  context.fillText(`ClubFrame • ${item.event.name} • ${user.role}`, 24, canvas.height - 22);

  const link = document.createElement("a");
  link.download = `${item.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-watermarked.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function connectNotifications() {
  const source = new EventSource("/api/notifications/stream");
  source.onmessage = async () => loadNotifications();
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    method: options.method || "GET",
    headers: options.body ? { "Content-Type": "application/json" } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function fileToData(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, type: file.type, dataUrl: reader.result });
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.src = src;
  });
}

function debounce(callback, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), wait);
  };
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

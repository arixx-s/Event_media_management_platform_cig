const pptxgen = require("pptxgenjs");
const path = require("path");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Student Team";
pptx.subject = "Event and Media Management Platform";
pptx.title = "ClubFrame Tech Stack Presentation";
pptx.company = "ClubFrame";
pptx.lang = "en-US";
pptx.theme = {
  headFontFace: "Aptos Display",
  bodyFontFace: "Aptos",
  lang: "en-US"
};
pptx.defineLayout({ name: "CUSTOM_WIDE", width: 13.333, height: 7.5 });
pptx.layout = "CUSTOM_WIDE";

const colors = {
  ink: "18212B",
  muted: "697386",
  paper: "F7F8FA",
  blue: "315B7D",
  green: "4E7C59",
  rust: "B75C4A",
  gold: "D9A441",
  white: "FFFFFF",
  line: "D8DEE7"
};

function addTitle(slide, title, subtitle) {
  slide.addText(title, {
    x: 0.55,
    y: 0.35,
    w: 7.8,
    h: 0.45,
    fontFace: "Aptos Display",
    fontSize: 24,
    bold: true,
    color: colors.ink,
    margin: 0
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.57,
      y: 0.82,
      w: 8.7,
      h: 0.3,
      fontSize: 9.5,
      color: colors.muted,
      margin: 0
    });
  }
}

function addFooter(slide, page) {
  slide.addShape(pptx.ShapeType.line, {
    x: 0.55,
    y: 7.05,
    w: 12.2,
    h: 0,
    line: { color: colors.line, width: 0.8 }
  });
  slide.addText(`ClubFrame | ${page}`, {
    x: 0.55,
    y: 7.14,
    w: 2.2,
    h: 0.16,
    fontSize: 7,
    color: colors.muted,
    margin: 0
  });
}

function card(slide, x, y, w, h, title, body, fill = colors.white) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.05,
    fill: { color: fill },
    line: { color: colors.line, width: 0.8 }
  });
  slide.addText(title, {
    x: x + 0.22,
    y: y + 0.18,
    w: w - 0.44,
    h: 0.26,
    fontSize: 12,
    bold: true,
    color: colors.ink,
    margin: 0
  });
  slide.addText(body, {
    x: x + 0.22,
    y: y + 0.56,
    w: w - 0.44,
    h: h - 0.72,
    fontSize: 8.7,
    color: colors.muted,
    breakLine: false,
    fit: "shrink",
    margin: 0.02,
    valign: "mid"
  });
}

function bulletList(slide, items, x, y, w, h, color = colors.ink) {
  slide.addText(items.map((text) => ({ text, options: { bullet: { indent: 10 }, hanging: 4 } })), {
    x,
    y,
    w,
    h,
    fontSize: 12,
    color,
    breakLine: true,
    fit: "shrink",
    paraSpaceAfterPt: 8,
    margin: 0
  });
}

let slide = pptx.addSlide();
slide.background = { color: colors.paper };
slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 7.5, fill: { color: colors.paper }, line: { color: colors.paper } });
slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 1.7, fill: { color: colors.blue }, line: { color: colors.blue } });
slide.addText("ClubFrame", { x: 0.65, y: 0.48, w: 5, h: 0.62, fontSize: 38, bold: true, color: colors.white, margin: 0 });
slide.addText("Event & Media Management Platform", { x: 0.68, y: 1.14, w: 6.5, h: 0.25, fontSize: 14, color: "E9EDF2", margin: 0 });
card(slide, 0.75, 2.25, 3.7, 1.35, "Problem", "Media from club events gets scattered across drives, chats, and personal folders, making discovery and sharing slow.", "FFFFFF");
card(slide, 4.75, 2.25, 3.7, 1.35, "Solution", "A centralized platform for event albums, uploads, access control, AI tagging, search, and social interactions.", "FFFFFF");
card(slide, 8.75, 2.25, 3.7, 1.35, "Submission", "Full-stack demo, README, schema, architecture diagram, PPT, and demo video guide.", "FFFFFF");
slide.addText("Built as a practical student project with simple folder names, readable code, and production-ready architecture notes.", {
  x: 0.75,
  y: 4.45,
  w: 11.5,
  h: 0.55,
  fontSize: 18,
  bold: true,
  color: colors.ink,
  margin: 0
});
addFooter(slide, 1);

slide = pptx.addSlide();
addTitle(slide, "Feature Coverage", "Mandatory problem statement features implemented in the working demo");
[
  ["Event Management", "Create events, event-wise albums, descriptions, metadata, sorting by name/date/category."],
  ["Media Upload", "Photo/video upload, bulk files, drag-and-drop, preview before upload, local optimized demo storage."],
  ["Access Control", "Public/private media with Admin, Photographer, Club Member, and Viewer roles."],
  ["Social Features", "Like, comment, download, favourite, tag users, and real-time notifications."],
  ["AI/ML Features", "Smart tags, advanced search, personalized face-match simulation."],
  ["Cloud + Watermark", "AWS S3-ready storage adapter and dynamic Canvas watermark on download."]
].forEach(([title, body], index) => {
  const x = index % 3 === 0 ? 0.65 : index % 3 === 1 ? 4.65 : 8.65;
  const y = index < 3 ? 1.45 : 3.8;
  card(slide, x, y, 3.25, 1.55, title, body);
});
addFooter(slide, 2);

slide = pptx.addSlide();
addTitle(slide, "Tech Stack", "Lean stack chosen to keep the project easy to run, review, and deploy");
card(slide, 0.75, 1.4, 2.7, 3.9, "Frontend", "HTML\nCSS\nVanilla JavaScript\nCanvas API\nServer-Sent Events client", "FFFFFF");
card(slide, 3.85, 1.4, 2.7, 3.9, "Backend", "Node.js HTTP server\nREST APIs\nRole access layer\nStatic file hosting\nUpload handling", "FFFFFF");
card(slide, 6.95, 1.4, 2.7, 3.9, "Data & Storage", "JSON demo database\nPostgreSQL schema\nLocal uploads\nAWS S3-ready adapter\nCDN-ready URLs", "FFFFFF");
card(slide, 10.05, 1.4, 2.55, 3.9, "AI/ML Demo", "Smart tag helper\nSearch index fields\nFace-match simulation\nProduction path: Rekognition or embeddings", "FFFFFF");
addFooter(slide, 3);

slide = pptx.addSlide();
addTitle(slide, "System Architecture", "How the browser, backend, storage, AI helpers, and database fit together");
const boxes = [
  ["Browser UI", 0.7, 2.0, colors.blue],
  ["Node API", 3.2, 2.0, colors.green],
  ["Access Layer", 5.6, 1.15, colors.rust],
  ["JSON Demo DB\nPostgreSQL Ready", 8.3, 1.15, colors.gold],
  ["Cloud Storage\nLocal / AWS S3", 8.3, 3.0, colors.blue],
  ["AI Helpers\nTags + Face Match", 5.6, 3.0, colors.green],
  ["Notifications\nSSE", 3.2, 4.55, colors.rust]
];
boxes.forEach(([text, x, y, color]) => {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w: 1.85, h: 0.82, rectRadius: 0.04, fill: { color }, line: { color } });
  slide.addText(text, { x: x + 0.12, y: y + 0.16, w: 1.61, h: 0.45, fontSize: 10, bold: true, color: colors.white, align: "center", valign: "mid", fit: "shrink", margin: 0 });
});
[
  [2.55, 2.4, 3.2, 2.4],
  [5.05, 2.4, 5.6, 1.55],
  [7.45, 1.55, 8.3, 1.55],
  [5.05, 2.4, 5.6, 3.4],
  [7.45, 3.4, 8.3, 3.4],
  [4.15, 2.85, 4.15, 4.55]
].forEach(([x1, y1, x2, y2]) => {
  slide.addShape(pptx.ShapeType.line, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color: colors.muted, width: 1.2, beginArrowType: "none", endArrowType: "triangle" } });
});
addFooter(slide, 4);

slide = pptx.addSlide();
addTitle(slide, "Database Design", "Production schema included in docs/database_schema.sql");
bulletList(slide, [
  "users: account identity and role",
  "events: event metadata, category, date, visibility",
  "media_items: event media, storage keys, owner, type, visibility",
  "media_tags: AI-generated and user-generated tags",
  "likes, favourites, comments, media_user_tags: social interactions",
  "face_search_requests and face_search_matches: personalized discovery",
  "notifications: real-time activity feed"
], 0.85, 1.35, 5.7, 4.9);
card(slide, 7.1, 1.35, 4.9, 3.5, "Scalability Notes", "Indexes are included for event date, category, media event lookup, upload time, tag search, and notification reads. The schema separates media metadata from storage so S3/CDN changes do not affect core records.");
addFooter(slide, 5);

slide = pptx.addSlide();
addTitle(slide, "Access Control & User Flows", "Role behavior shown directly in the demo");
card(slide, 0.8, 1.35, 2.7, 1.5, "Admin", "Create events, upload media, view public and private content, manage all workflows.");
card(slide, 3.75, 1.35, 2.7, 1.5, "Photographer", "Upload event media, view private albums, receive notifications on interactions.");
card(slide, 6.7, 1.35, 2.7, 1.5, "Club Member", "View private club media, like, favourite, comment, download, and tag themselves.");
card(slide, 9.65, 1.35, 2.7, 1.5, "Viewer", "Browse public albums only, keeping club-only content protected.");
bulletList(slide, [
  "Private media is filtered by the backend before it reaches the browser.",
  "Upload actions are allowed only for Admin and Photographer roles.",
  "Social actions create notification records and stream updates to connected clients."
], 1.0, 4.1, 10.8, 1.6, colors.ink);
addFooter(slide, 6);

slide = pptx.addSlide();
addTitle(slide, "Deployment Plan", "How to move the demo into a production environment");
card(slide, 0.8, 1.45, 3.4, 3.9, "Current Demo", "Node app served on localhost\nJSON database\nLocal uploaded files\nNo external dependency install needed");
card(slide, 4.65, 1.45, 3.4, 3.9, "Cloud Version", "Deploy Node app on Render/Railway/Fly/EC2\nUse PostgreSQL\nStore media in AWS S3\nServe through CDN");
card(slide, 8.5, 1.45, 3.4, 3.9, "AI Version", "Replace helper functions with AWS Rekognition, image labels, face collections, or embedding-based search.");
addFooter(slide, 7);

slide = pptx.addSlide();
slide.background = { color: colors.blue };
slide.addText("Submission Checklist", { x: 0.8, y: 0.7, w: 7, h: 0.55, fontSize: 30, bold: true, color: colors.white, margin: 0 });
bulletList(slide, [
  "Working full-stack project",
  "README and setup instructions",
  "Database schema",
  "Architecture diagram",
  "Technical presentation",
  "Demo video guide",
  "Bonus features intentionally skipped"
], 1.0, 1.75, 6.0, 4.5, colors.white);
slide.addText("ClubFrame is built to show problem understanding, usability, backend architecture, cloud readiness, and AI/ML feature coverage.", {
  x: 7.2,
  y: 2.0,
  w: 4.8,
  h: 1.6,
  fontSize: 20,
  bold: true,
  color: colors.white,
  fit: "shrink",
  margin: 0
});
addFooter(slide, 8);

const output = path.join(__dirname, "..", "deliverables", "ClubFrame_Tech_Stack_Presentation.pptx");
pptx.writeFile({ fileName: output });

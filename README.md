# ClubFrame - Event & Media Management Platform

ClubFrame is a full-stack web platform for clubs, photographers, and members to manage event photos and videos in one place. It covers event-wise albums, role-based access, uploads, social actions, AI-style tagging and search, personalized photo discovery, cloud-ready storage, notifications, and watermarked downloads.

---

## Live Demo

**Deployed Application:**
https://clubframe.onrender.com/

The application is publicly accessible through the deployed Render instance above. All major features including event management, media uploads, role-based access control, social interactions, search, notifications, and personalized media discovery can be tested using the demo accounts provided below.

---

## Submitted By

**Name:** Aric Sukhija
**Enrollment Number:** 24113021

---

## Problem Covered

Clubs often store event photos and videos across personal drives, messaging groups, and scattered cloud folders. This makes media difficult to organize, search, share, and preserve.

ClubFrame centralizes event media management by enabling organizers to create events, photographers to upload content, members to discover their photos, and viewers to browse public albums through a single platform.

---

## Tech Stack

### Frontend

* HTML
* CSS
* Vanilla JavaScript

### Backend

* Node.js HTTP Server

### Data Storage

* JSON-based storage for demo deployment
* PostgreSQL production schema included in `docs/database_schema.sql`

### Media Storage

* Local file storage (demo)
* AWS S3-ready storage adapter (`backend/cloudStorage.js`)

### Real-Time Features

* Server-Sent Events (SSE)

### AI/ML Features

* Smart tag generation
* Personalized photo discovery
* Face-match simulation

### Media Processing

* Dynamic watermark generation using Canvas API

---

## Mandatory Deliverables

* GitHub Repository (source code)
* Working Live Demo: https://clubframe.onrender.com/
* Documentation (README)
* Database Schema (`docs/database_schema.sql`)
* Architecture Documentation (`docs/architecture.md`)

---

## Additional Deliverables

Presentation and demo video are hosted separately and can be accessed using the following Google Drive folder:

### Google Drive Deliverables

https://drive.google.com/drive/folders/1WJ4LiWl9rYIHk5XlP4qghzAuStng7xyH

Contents:

* Project Presentation (PPT)
* Demo Video Recording
* Additional Submission Assets

---

## How To Run Locally

### Reset Demo Data

```bash
npm run seed
```

### Start Server

```bash
npm start
```

### Open Application

```text
http://localhost:3000
```

No package installation is required because the project uses only Node.js built-in modules.

---

## Demo Accounts

| User         | Role         | Access                                                     |
| ------------ | ------------ | ---------------------------------------------------------- |
| Aarav Sharma | Admin        | Create events, upload media, access public/private content |
| Mira Kapoor  | Photographer | Upload media, access public/private content                |
| Kabir Mehta  | Club Member  | View private and public content, interact with media       |
| Riya Sen     | Viewer       | View public content only                                   |

Use the user selector in the top-right corner to switch between roles.

---

## Features Implemented

### Event Management

* Create events
* Event descriptions and metadata
* Event-wise albums
* Event sorting by date, category, and name

### Media Management

* Upload photos and videos
* Bulk upload support
* Drag-and-drop upload interface
* Media preview before upload
* Public and private visibility controls

### Role-Based Access Control

* Admin
* Photographer
* Club Member
* Viewer

### Social Features

* Like media
* Favourite media
* Comment on media
* User tagging
* Share-ready URLs

### Search & Discovery

* Search by event name
* Search by tags
* Search by upload date
* Search by uploader
* Personalized media discovery

### AI-Assisted Features

* Smart tag generation based on filename and event context
* Face-match simulation for personalized media retrieval

### Real-Time Features

* Live notifications using Server-Sent Events

### Media Security

* Dynamic watermark generation during downloads
* Watermark includes club name, event name, and user role

### Cloud Readiness

* AWS S3-compatible storage adapter
* Production-ready database schema included

---

## Project Structure

```text
event-media-management-platform/
│
├── backend/
│   ├── data/
│   │   ├── seedData.json
│   │   └── database.json
│   ├── aiHelpers.js
│   ├── cloudStorage.js
│   ├── database.js
│   └── server.js
│
├── docs/
│   ├── architecture.md
│   └── database_schema.sql
│
├── frontend/
│   ├── assets/
│   │   └── media/
│   ├── app.js
│   ├── index.html
│   └── styles.css
│
├── scripts/
│   ├── create-presentation.js
│   └── reset-demo-data.js
│
├── storage/
│   └── uploads/
│
├── README.md
└── package.json
```

---

## API Summary

| Method | Endpoint                           | Purpose                       |
| ------ | ---------------------------------- | ----------------------------- |
| GET    | `/api/users`                       | List users and roles          |
| GET    | `/api/events?sortBy=date`          | Retrieve sorted events        |
| POST   | `/api/events`                      | Create event                  |
| GET    | `/api/media?userId=...&search=...` | Retrieve visible media        |
| POST   | `/api/media`                       | Upload media                  |
| POST   | `/api/media/:id/like`              | Toggle like                   |
| POST   | `/api/media/:id/favourite`         | Toggle favourite              |
| POST   | `/api/media/:id/comment`           | Add comment                   |
| POST   | `/api/media/:id/tag`               | Tag user                      |
| POST   | `/api/face-search`                 | Personalized media discovery  |
| GET    | `/api/notifications/stream`        | Real-time notification stream |

---

## Deployment

### Live Deployment

https://clubframe.onrender.com/

### Deployment Platform

* Render

### Deployment Notes

The current deployment uses JSON-based persistence for demonstration purposes.

For production environments:

* Replace JSON storage with PostgreSQL
* Store uploaded media in AWS S3
* Store only object keys/CDN URLs in the database
* Configure CDN caching for media delivery
* Enable secure authentication and authorization

---

## Future Production Improvements

* PostgreSQL integration
* JWT/session-based authentication
* AWS Rekognition or face embedding service integration
* Automated image compression pipeline
* CDN-backed media delivery
* Automated testing suite
* CI/CD pipeline
* Advanced analytics dashboard
* Role-specific notification preferences

---

## Submission Notes

This repository contains:

* Complete source code
* Frontend and backend implementation
* Database schema
* Architecture documentation
* Live deployed application
* Demo assets

Presentation files and demo videos are hosted separately through the Google Drive folder linked above.

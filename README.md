# ClubFrame - Event & Media Management Platform

ClubFrame is a full-stack web platform for clubs, photographers, and members to manage event photos and videos in one place. It covers event-wise albums, role-based access, uploads, social actions, AI-style tagging and search, personalized photo discovery, cloud-ready storage, notifications, and watermarked downloads.

---

## Submitted By

**Name:** Aric Sukhija
**Enrollment Number:** 24113021

---

## Problem Covered

Clubs usually keep event photos in scattered drives and personal folders. ClubFrame centralizes that workflow so organizers can create events, photographers can upload media, members can discover their photos, and viewers can browse public albums.

## Tech Stack

* Frontend: HTML, CSS, and vanilla JavaScript
* Backend: Node.js HTTP server
* Database for demo: JSON file storage in `backend/data/database.json`
* Production database design: PostgreSQL schema in `docs/database_schema.sql`
* Storage: local demo storage with an AWS S3-ready adapter in `backend/cloudStorage.js`
* Real-time updates: Server-Sent Events
* AI/ML demo: smart tag generation and face-match simulation in `backend/aiHelpers.js`
* Watermarking: browser Canvas API during download

## Mandatory Deliverables

* GitHub repository: this folder is ready to push as a repository
* Working demo: run locally with the commands below
* Documentation/README: this file
* Database schema: `docs/database_schema.sql`
* Architecture diagram: `docs/architecture.md`

### Additional Deliverables

The presentation and demo video have been removed from this repository and are provided through the following Google Drive folder:

**Google Drive Deliverables:**
https://drive.google.com/drive/folders/1WJ4LiWl9rYIHk5XlP4qghzAuStng7xyH

Contents:

* Project Presentation (PPT)
* Demo Video Recording
* Additional Submission Assets

## How To Run

```bash
npm run seed
npm start
```

Open:

```text
http://localhost:3000
```

No package installation is required because the project uses Node.js built-in modules only.

## Demo Accounts

| User         | Role         | Access                                     |
| ------------ | ------------ | ------------------------------------------ |
| Aarav Sharma | Admin        | Create events, upload, view public/private |
| Mira Kapoor  | Photographer | Upload media, view public/private          |
| Kabir Mehta  | Club Member  | View public/private, interact              |
| Riya Sen     | Viewer       | View public media only                     |

Use the user selector in the top-right corner to switch roles.

## Features Implemented

* Create and manage events
* Event-wise albums
* Event descriptions and metadata
* Sort events by name, date, and category
* Upload photos and videos
* Bulk upload support
* Drag-and-drop upload area
* Media preview before upload
* Public and private media access
* Roles: Admin, Photographer, Club Member, Viewer
* Like, comment, share-ready URLs, download, favourite, and tag users
* Real-time notification stream
* Smart image tagging based on event and filename context
* Search by event name, tags, upload date, and uploader name
* Personalized photo discovery using tagged user/reference selfie signature
* Cloud storage adapter prepared for AWS S3
* Dynamic watermark on image downloads using club name, event name, and user role

## Project Structure

```text
event-media-management-platform/
  backend/
    data/
      seedData.json
      database.json
    aiHelpers.js
    cloudStorage.js
    database.js
    server.js
  docs/
    architecture.md
    database_schema.sql
  frontend/
    assets/
      media/
    app.js
    index.html
    styles.css
  scripts/
    create-presentation.js
    reset-demo-data.js
  storage/
    uploads/
  README.md
  package.json
```

## API Summary

| Method | Endpoint                           | Purpose                         |
| ------ | ---------------------------------- | ------------------------------- |
| GET    | `/api/users`                       | List demo users and roles       |
| GET    | `/api/events?sortBy=date`          | List sorted events              |
| POST   | `/api/events`                      | Create an event                 |
| GET    | `/api/media?userId=...&search=...` | List visible media              |
| POST   | `/api/media`                       | Upload media                    |
| POST   | `/api/media/:id/like`              | Toggle like                     |
| POST   | `/api/media/:id/favourite`         | Toggle favourite                |
| POST   | `/api/media/:id/comment`           | Add comment                     |
| POST   | `/api/media/:id/tag`               | Tag a user                      |
| POST   | `/api/face-search`                 | Find personalized media matches |
| GET    | `/api/notifications/stream`        | Real-time notification stream   |

## Deployment Notes

For a live demo, deploy the Node app to Render, Railway, Fly.io, or an EC2 instance. Set `PORT` from the platform. For production storage, replace the local file save logic inside `backend/cloudStorage.js` with AWS S3 `PutObject` calls and store only the S3 object key/public CDN URL in the database.

## Future Production Improvements

* Replace JSON storage with PostgreSQL using the included schema
* Add JWT/session authentication
* Add real AWS Rekognition or a face embedding service
* Add image compression pipeline before storage
* Add CDN in front of uploaded media
* Add automated tests and CI/CD

## Submission Notes

This repository contains the complete source code, documentation, architecture design, and database schema required for evaluation.

Presentation files and demo videos are hosted separately on Google Drive and can be accessed using the link provided above.

# Architecture Diagram

```mermaid
flowchart LR
  User["Browser User"] --> UI["Frontend<br/>HTML CSS JavaScript"]
  UI --> API["Node.js Backend API"]
  UI --> SSE["Notification Stream<br/>Server-Sent Events"]
  API --> Auth["Role Access Layer<br/>Admin Photographer Member Viewer"]
  API --> DB["Demo JSON Database<br/>Production: PostgreSQL"]
  API --> Storage["Cloud Storage Adapter<br/>Local Demo / AWS S3"]
  API --> AI["AI Helper Layer<br/>Smart Tags + Face Match"]
  UI --> Canvas["Canvas Watermarking<br/>Download Flow"]
  Storage --> CDN["Future CDN Delivery"]
```

## Request Flow

1. User selects a role from the frontend.
2. Frontend calls the Node API with `userId`.
3. Backend applies role rules before returning private media.
4. Uploads go through the cloud storage adapter.
5. AI helpers generate media tags from event and filename context.
6. Social actions update likes, comments, favourites, tagged users, and notifications.
7. Browser listens to the notification stream for real-time updates.
8. Image downloads are watermarked in the browser using Canvas.

## Main Components

| Component | File | Responsibility |
| --- | --- | --- |
| Frontend | `frontend/index.html`, `frontend/app.js`, `frontend/styles.css` | UI, search, upload previews, interactions |
| API server | `backend/server.js` | Routes, access control, static hosting |
| Data layer | `backend/database.js` | JSON demo database read/write |
| Storage layer | `backend/cloudStorage.js` | Local storage now, AWS S3 adapter point |
| AI layer | `backend/aiHelpers.js` | Smart tagging and personalized match demo |
| Schema | `docs/database_schema.sql` | Production relational database design |

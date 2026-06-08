CREATE TABLE users (
  id UUID PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  role VARCHAR(40) NOT NULL CHECK (role IN ('Admin', 'Photographer', 'Club Member', 'Viewer')),
  avatar_color VARCHAR(20),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE events (
  id UUID PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  event_date DATE NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  visibility VARCHAR(20) NOT NULL CHECK (visibility IN ('Public', 'Private')),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE media_items (
  id UUID PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  title VARCHAR(180) NOT NULL,
  media_type VARCHAR(20) NOT NULL CHECK (media_type IN ('image', 'video')),
  storage_provider VARCHAR(80) NOT NULL,
  storage_key TEXT NOT NULL,
  public_url TEXT NOT NULL,
  visibility VARCHAR(20) NOT NULL CHECK (visibility IN ('Public', 'Private')),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE media_tags (
  id UUID PRIMARY KEY,
  media_id UUID NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  tag VARCHAR(80) NOT NULL,
  source VARCHAR(40) NOT NULL CHECK (source IN ('AI', 'User')),
  UNIQUE (media_id, tag)
);

CREATE TABLE likes (
  media_id UUID NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (media_id, user_id)
);

CREATE TABLE favourites (
  media_id UUID NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (media_id, user_id)
);

CREATE TABLE comments (
  id UUID PRIMARY KEY,
  media_id UUID NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE media_user_tags (
  media_id UUID NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  tagged_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tagged_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (media_id, tagged_user_id)
);

CREATE TABLE face_search_requests (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reference_image_key TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Queued',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE face_search_matches (
  request_id UUID NOT NULL REFERENCES face_search_requests(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  confidence NUMERIC(5, 2) NOT NULL,
  PRIMARY KEY (request_id, media_id)
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_media_event ON media_items(event_id);
CREATE INDEX idx_media_uploaded_at ON media_items(uploaded_at);
CREATE INDEX idx_media_tags_tag ON media_tags(tag);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

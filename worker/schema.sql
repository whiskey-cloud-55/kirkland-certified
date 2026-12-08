CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  apple_sub  TEXT UNIQUE NOT NULL,
  email      TEXT,
  created_at INTEGER DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS checkins (
  user_id     INTEGER NOT NULL,
  location_id INTEGER NOT NULL,
  created_at  INTEGER DEFAULT (unixepoch()),
  PRIMARY KEY (user_id, location_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Additive. No access to, copies of, or changes to the original household tables.
CREATE TABLE IF NOT EXISTS service_homes (
  home TEXT PRIMARY KEY, surname TEXT NOT NULL, login TEXT UNIQUE NOT NULL,
  original INTEGER NOT NULL DEFAULT 0, members TEXT NOT NULL, generation INTEGER NOT NULL DEFAULT 1, enabled INTEGER NOT NULL DEFAULT 1
);
CREATE UNIQUE INDEX IF NOT EXISTS service_original ON service_homes(original) WHERE original=1;
CREATE TABLE IF NOT EXISTS service_sessions (
  digest TEXT PRIMARY KEY, home TEXT NOT NULL REFERENCES service_homes(home),
  generation INTEGER NOT NULL, member TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS service_session_home ON service_sessions(home);
CREATE INDEX IF NOT EXISTS service_session_expiry ON service_sessions(expires);
CREATE TABLE IF NOT EXISTS service_limits (
  bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS service_limit_expiry ON service_limits(expires);
CREATE TABLE IF NOT EXISTS service_weeks (
  home TEXT NOT NULL REFERENCES service_homes(home), week TEXT NOT NULL,
  revision TEXT NOT NULL, published INTEGER NOT NULL, payload TEXT NOT NULL,
  PRIMARY KEY(home,week)
);
CREATE TABLE IF NOT EXISTS service_records (
  home TEXT NOT NULL REFERENCES service_homes(home), area TEXT NOT NULL, id TEXT NOT NULL,
  updated_at TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(home,area,id)
);
CREATE TABLE IF NOT EXISTS service_photos (
  home TEXT NOT NULL REFERENCES service_homes(home), id TEXT NOT NULL, week TEXT NOT NULL,
  owner TEXT NOT NULL, created INTEGER NOT NULL, jpeg BLOB NOT NULL CHECK (length(jpeg)<=1200000),
  PRIMARY KEY(home,id)
);
CREATE INDEX IF NOT EXISTS service_photo_expiry ON service_photos(created);
CREATE INDEX IF NOT EXISTS service_photo_week ON service_photos(home,week,created);
CREATE TABLE IF NOT EXISTS service_profiles (
  home TEXT NOT NULL REFERENCES service_homes(home), member TEXT NOT NULL,
  version INTEGER NOT NULL, payload TEXT NOT NULL, updated INTEGER NOT NULL,
  PRIMARY KEY(home,member)
);
CREATE TABLE IF NOT EXISTS service_pins (
  home TEXT NOT NULL REFERENCES service_homes(home), member TEXT NOT NULL,
  verifier TEXT NOT NULL, PRIMARY KEY(home,member)
);

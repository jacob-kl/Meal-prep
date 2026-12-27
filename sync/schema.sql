CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  updated_at TEXT NOT NULL,
  payload TEXT NOT NULL
);

-- One weekly visit and independent meal overrides. Zero is an explicit count.
CREATE TABLE IF NOT EXISTS servings (
  id TEXT PRIMARY KEY,
  updated_at TEXT NOT NULL,
  payload TEXT NOT NULL
);

-- Only private endpoints use these tables. Never include them in the feedback export.
CREATE TABLE IF NOT EXISTS household (
  id TEXT PRIMARY KEY,
  updated_at TEXT NOT NULL,
  payload TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS private_receipts (
  id TEXT PRIMARY KEY,
  week TEXT NOT NULL,
  owner TEXT NOT NULL,
  created INTEGER NOT NULL,
  jpeg BLOB NOT NULL CHECK (length(jpeg) <= 1200000)
);
CREATE INDEX IF NOT EXISTS receipt_expiry ON private_receipts(created);
CREATE INDEX IF NOT EXISTS receipt_week ON private_receipts(week,created);

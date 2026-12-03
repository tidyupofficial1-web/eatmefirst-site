CREATE TABLE IF NOT EXISTS climate_summary (
  point TEXT PRIMARY KEY,
  payload TEXT,
  lease TEXT,
  lease_until INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE neon_devtest_saves (
  recovery_digest TEXT PRIMARY KEY NOT NULL CHECK(length(recovery_digest)=64),
  revision INTEGER NOT NULL CHECK(revision>=1),
  saved_at INTEGER NOT NULL,
  payload TEXT NOT NULL
);

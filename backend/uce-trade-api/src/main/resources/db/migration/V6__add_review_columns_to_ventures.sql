-- UT-140 / US-16 (FR-30): who reviewed a venture and when.

ALTER TABLE ventures ADD COLUMN IF NOT EXISTS reviewed_by VARCHAR(64);
ALTER TABLE ventures ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP(6) WITH TIME ZONE;
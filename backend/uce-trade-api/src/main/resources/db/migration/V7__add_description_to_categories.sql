-- UT-28 / US-07: description of each category.

ALTER TABLE categories ADD COLUMN IF NOT EXISTS description TEXT;
-- UT-28 / US-07 (T-07.1): categories catalog table and FK from ventures.

CREATE TABLE IF NOT EXISTS categories (
    id         UUID                        NOT NULL,
    name       VARCHAR(120)                NOT NULL,
    slug       VARCHAR(120)                NOT NULL,
    icon_url   VARCHAR(512),
    created_at TIMESTAMP(6) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP(6) WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT categories_pkey PRIMARY KEY (id),
    CONSTRAINT uq_categories_slug UNIQUE (slug)
);

INSERT INTO categories (id, name, slug, icon_url) VALUES
    ('3c99a12b-44d1-4e8a-9123-abcdef123456', 'Design',              'design',              NULL),
    ('4d88b23c-55e2-4f9b-8234-bcdef1234567', 'Software & Tech',     'software-tech',       NULL),
    ('5e77c34d-66f3-4a0c-9345-cdef12345678', 'Academic Tutoring',   'academic-tutoring',   NULL),
    ('6f66d45e-7704-4b1d-a456-def123456789', 'Photography & Video', 'photography-video',   NULL),
    ('7055e56f-8815-4c2e-b567-ef1234567890', 'Marketing & Writing', 'marketing-writing',   NULL),
    ('8144f670-9926-4d3f-c678-f12345678901', 'Other Services',      'other-services',      NULL)
ON CONFLICT (slug) DO NOTHING;

-- Normaliza cualquier category_id huérfano antes de crear la FK
UPDATE ventures v
SET category_id = '8144f670-9926-4d3f-c678-f12345678901'
WHERE NOT EXISTS (
    SELECT 1 FROM categories c WHERE c.id = v.category_id
);

ALTER TABLE ventures
    ADD CONSTRAINT fk_ventures_category
    FOREIGN KEY (category_id) REFERENCES categories (id);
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
    ('11111111-1111-4111-8111-111111111101', 'Tecnología',         'tecnologia',        NULL),
    ('11111111-1111-4111-8111-111111111102', 'Gastronomía',        'gastronomia',       NULL),
    ('11111111-1111-4111-8111-111111111103', 'Artes y Diseño',     'artes-y-diseno',    NULL),
    ('11111111-1111-4111-8111-111111111104', 'Servicios',          'servicios',         NULL),
    ('11111111-1111-4111-8111-111111111105', 'Moda y Accesorios',  'moda-y-accesorios', NULL),
    ('11111111-1111-4111-8111-111111111106', 'Educación',          'educacion',         NULL)
ON CONFLICT (slug) DO NOTHING;

-- Normaliza cualquier category_id huérfano antes de crear la FK
UPDATE ventures v
SET category_id = '11111111-1111-4111-8111-111111111104'
WHERE NOT EXISTS (
    SELECT 1 FROM categories c WHERE c.id = v.category_id
);

ALTER TABLE ventures
    ADD CONSTRAINT fk_ventures_category
    FOREIGN KEY (category_id) REFERENCES categories (id);

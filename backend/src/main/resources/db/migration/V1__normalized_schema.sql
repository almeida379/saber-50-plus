CREATE TABLE cities (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    normalized_name VARCHAR(120) NOT NULL UNIQUE
);

CREATE TABLE categories (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(110) NOT NULL UNIQUE
);

CREATE TABLE app_users (
    id UUID PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    city_id UUID NOT NULL REFERENCES cities(id),
    bio VARCHAR(280),
    avatar_url VARCHAR(2048),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT app_users_email_lowercase CHECK (email = lower(email))
);
CREATE INDEX idx_app_users_city ON app_users(city_id);

CREATE TABLE skills (
    id UUID PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    normalized_name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE user_skills (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id),
    CONSTRAINT uq_user_skill UNIQUE (user_id, skill_id)
);
CREATE INDEX idx_user_skills_user ON user_skills(user_id);

CREATE TABLE publications (
    id UUID PRIMARY KEY,
    author_id UUID NOT NULL REFERENCES app_users(id),
    category_id UUID REFERENCES categories(id),
    city_id UUID REFERENCES cities(id),
    publication_type VARCHAR(12) NOT NULL CHECK (publication_type IN ('COURSE', 'PROJECT')),
    status VARCHAR(12) NOT NULL CHECK (status IN ('DRAFT', 'PUBLISHED')),
    title VARCHAR(90) NOT NULL,
    description VARCHAR(1200),
    objectives VARCHAR(1200),
    cover_url VARCHAR(2048),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT ck_published_complete CHECK (status = 'DRAFT' OR (category_id IS NOT NULL AND city_id IS NOT NULL AND description IS NOT NULL AND objectives IS NOT NULL))
);
CREATE INDEX idx_publications_author_created ON publications(author_id, created_at DESC);
CREATE INDEX idx_publications_explore ON publications(status, publication_type, created_at DESC);
CREATE INDEX idx_publications_category ON publications(category_id);
CREATE INDEX idx_publications_city ON publications(city_id);

CREATE TABLE course_details (
    id UUID PRIMARY KEY,
    publication_id UUID NOT NULL UNIQUE REFERENCES publications(id) ON DELETE CASCADE,
    modality VARCHAR(16) NOT NULL CHECK (modality IN ('ONLINE', 'IN_PERSON', 'HYBRID'))
);

CREATE TABLE course_lessons (
    id UUID PRIMARY KEY,
    course_id UUID NOT NULL REFERENCES course_details(id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 0),
    title VARCHAR(120) NOT NULL,
    description VARCHAR(600),
    material_url VARCHAR(2048),
    CONSTRAINT uq_lesson_position UNIQUE (course_id, position)
);

CREATE TABLE project_details (
    id UUID PRIMARY KEY,
    publication_id UUID NOT NULL UNIQUE REFERENCES publications(id) ON DELETE CASCADE,
    offer VARCHAR(1200)
);

CREATE TABLE enrollments (
    id UUID PRIMARY KEY,
    publication_id UUID NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_enrollment_publication_user UNIQUE (publication_id, user_id)
);
CREATE INDEX idx_enrollments_user_created ON enrollments(user_id, created_at DESC);

CREATE TABLE project_interests (
    id UUID PRIMARY KEY,
    publication_id UUID NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_project_interest_publication_user UNIQUE (publication_id, user_id)
);
CREATE INDEX idx_project_interests_user_created ON project_interests(user_id, created_at DESC);

CREATE TABLE publication_likes (
    id UUID PRIMARY KEY,
    publication_id UUID NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_publication_like_user UNIQUE (publication_id, user_id)
);
CREATE INDEX idx_publication_likes_publication ON publication_likes(publication_id);

CREATE TABLE comments (
    id UUID PRIMARY KEY,
    publication_id UUID NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
    author_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    body VARCHAR(600) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_comments_publication_created ON comments(publication_id, created_at);
CREATE INDEX idx_comments_author_created ON comments(author_id, created_at DESC);

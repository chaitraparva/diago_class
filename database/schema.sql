-- ═══════════════════════════════════════════════════════════
--  Diago Academy — database schema (PostgreSQL)
--  Mirrors the dummy data in src/data/*.json
-- ═══════════════════════════════════════════════════════════

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  name          VARCHAR(120) NOT NULL,
  phone         VARCHAR(20),
  experience    VARCHAR(40) DEFAULT 'Beginner',
  password_hash TEXT NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  role          VARCHAR(20) DEFAULT 'learner',      -- learner | mentor | admin
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE otp_codes (
  id         SERIAL PRIMARY KEY,
  email      VARCHAR(255) NOT NULL,
  code_hash  TEXT NOT NULL,
  purpose    VARCHAR(20) NOT NULL,                  -- signup | reset
  attempts   INT DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  verified   BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE mentors (
  id      VARCHAR(60) PRIMARY KEY,
  name    VARCHAR(120) NOT NULL,
  role    VARCHAR(120),
  bio     TEXT,
  photo_url TEXT,
  initial CHAR(1),
  color   VARCHAR(9)
);

CREATE TABLE courses (
  id                VARCHAR(80) PRIMARY KEY,         -- slug, e.g. candlestick-trading-mastery
  title             VARCHAR(200) NOT NULL,
  type              VARCHAR(20) NOT NULL,            -- live | recorded
  level             VARCHAR(20) NOT NULL,            -- Beginner | Intermediate | Advanced
  category          VARCHAR(60),
  price             INT NOT NULL,                    -- in rupees
  mrp               INT,
  mentor_id         VARCHAR(60) REFERENCES mentors(id),
  short_description TEXT,
  description       TEXT,
  thumbnail         TEXT,
  trailer_url       TEXT,
  language          VARCHAR(30) DEFAULT 'English',
  duration          VARCHAR(30),
  outcomes          JSONB DEFAULT '[]',
  requirements      JSONB DEFAULT '[]',
  rating            NUMERIC(2,1),
  learners          INT DEFAULT 0,
  published         BOOLEAN DEFAULT TRUE,
  created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE modules (
  id        SERIAL PRIMARY KEY,
  course_id VARCHAR(80) REFERENCES courses(id) ON DELETE CASCADE,
  position  INT NOT NULL,
  title     VARCHAR(200) NOT NULL
);

CREATE TABLE lessons (
  id         VARCHAR(120) PRIMARY KEY,
  module_id  INT REFERENCES modules(id) ON DELETE CASCADE,
  course_id  VARCHAR(80) REFERENCES courses(id) ON DELETE CASCADE,
  position   INT NOT NULL,
  title      VARCHAR(200) NOT NULL,
  duration   VARCHAR(10),
  video_url  TEXT,                                   -- from your video host (Bunny/Mux/Vimeo)
  is_free    BOOLEAN DEFAULT FALSE,
  notes      TEXT
);

CREATE TABLE bundles (
  id          VARCHAR(80) PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  level       VARCHAR(30),
  description TEXT,
  price       INT NOT NULL,
  mrp         INT,
  featured    BOOLEAN DEFAULT FALSE,
  thumbnail   TEXT
);
CREATE TABLE bundle_courses (
  bundle_id VARCHAR(80) REFERENCES bundles(id) ON DELETE CASCADE,
  course_id VARCHAR(80) REFERENCES courses(id) ON DELETE CASCADE,
  PRIMARY KEY (bundle_id, course_id)
);

CREATE TABLE live_sessions (
  id            VARCHAR(80) PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  description   TEXT,
  session_date  DATE NOT NULL,
  start_time    TIME NOT NULL,                        -- IST
  end_time      TIME NOT NULL,
  mentor_id     VARCHAR(60) REFERENCES mentors(id),
  seats         INT NOT NULL,
  is_free       BOOLEAN DEFAULT FALSE,
  course_id     VARCHAR(80) REFERENCES courses(id),   -- NULL for open sessions
  meeting_url   TEXT,                                 -- Zoom / Meet / YouTube Live
  recording_url TEXT
);
CREATE TABLE live_registrations (
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(80) REFERENCES live_sessions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, session_id)
);
-- seats left = seats - (SELECT count(*) FROM live_registrations WHERE session_id = ...)

CREATE TABLE podcast_seasons (
  id          VARCHAR(40) PRIMARY KEY,
  number      INT NOT NULL,
  title       VARCHAR(200) NOT NULL,
  description TEXT
);
CREATE TABLE podcast_episodes (
  id           VARCHAR(40) PRIMARY KEY,               -- e.g. s1e1
  season_id    VARCHAR(40) REFERENCES podcast_seasons(id) ON DELETE CASCADE,
  episode      INT NOT NULL,
  title        VARCHAR(200) NOT NULL,
  guest        VARCHAR(200),
  description  TEXT,
  duration     VARCHAR(20),
  video_url    TEXT,
  thumbnail    TEXT,
  views        INT DEFAULT 0,
  published_at DATE
);
CREATE TABLE saved_episodes (
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  episode_id VARCHAR(40) REFERENCES podcast_episodes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, episode_id)
);

CREATE TABLE orders (
  id               VARCHAR(40) PRIMARY KEY,
  user_id          UUID REFERENCES users(id),
  product_type     VARCHAR(10) NOT NULL,              -- course | bundle
  product_id       VARCHAR(80) NOT NULL,
  amount           INT NOT NULL,                      -- incl. GST, in rupees
  coupon           VARCHAR(40),
  method           VARCHAR(20),
  status           VARCHAR(20) DEFAULT 'pending',     -- pending | paid | failed | refunded
  gateway_order_id TEXT,                              -- Razorpay / Stripe reference
  created_at       TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE enrolments (
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  product_type VARCHAR(10) NOT NULL,
  product_id   VARCHAR(80) NOT NULL,
  order_id     VARCHAR(40) REFERENCES orders(id),
  enrolled_at  TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, product_type, product_id)
);
CREATE TABLE lesson_progress (
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  lesson_id    VARCHAR(120) REFERENCES lessons(id) ON DELETE CASCADE,
  course_id    VARCHAR(80) REFERENCES courses(id),
  completed    BOOLEAN DEFAULT FALSE,
  last_watched TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE enquiries (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(120), email VARCHAR(255), phone VARCHAR(20),
  topic      VARCHAR(60), message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE ad_campaigns (                              -- only for direct sponsors
  id          SERIAL PRIMARY KEY,
  placement   VARCHAR(20) NOT NULL,                    -- preroll | native | leaderboard | sidebar
  advertiser  VARCHAR(120),
  title       VARCHAR(200), body TEXT, cta VARCHAR(40),
  media_url   TEXT, click_url TEXT,
  starts_at   DATE, ends_at DATE,
  impressions INT DEFAULT 0, clicks INT DEFAULT 0,
  active      BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_lessons_course ON lessons(course_id);
CREATE INDEX idx_episodes_season ON podcast_episodes(season_id);
CREATE INDEX idx_orders_user ON orders(user_id);

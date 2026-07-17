-- ============================================================================
--  Loopwork (B2B SaaS)  ·  Product Analytics Warehouse  ·  Schema DDL
--  Dialect: PostgreSQL (works on Snowflake/BigQuery with minor type tweaks)
--  Author: <your name> — Product Analyst portfolio project
-- ============================================================================

DROP TABLE IF EXISTS support_tickets;
DROP TABLE IF EXISTS feature_usage_monthly;
DROP TABLE IF EXISTS monthly_account_metrics;
DROP TABLE IF EXISTS subscriptions;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS accounts;

-- ---- Dimension: accounts (one row per customer company) --------------------
CREATE TABLE accounts (
    account_id          INTEGER PRIMARY KEY,
    account_name        TEXT,
    industry            TEXT,
    country             TEXT,
    company_size        TEXT,          -- 1-10, 11-50, 51-200, 201-1000, 1000+
    acquisition_channel TEXT,
    signup_date         DATE NOT NULL,
    plan_at_signup      TEXT           -- Free / Pro / Business / Enterprise
);

-- ---- Dimension: users (many users per account) ----------------------------
CREATE TABLE users (
    user_id         INTEGER PRIMARY KEY,
    account_id      INTEGER REFERENCES accounts(account_id),
    signup_date     DATE NOT NULL,
    role            TEXT,              -- Admin / Member / Viewer
    is_activated    SMALLINT,          -- 1 if reached activation ("aha") within 14d
    activation_date DATE
);

-- ---- Fact: subscription periods (SCD-style; MRR movements) -----------------
-- One row per plan/seat period. movement = new/expansion/contraction.
-- status = active/changed/churned. end_date NULL = currently active period.
CREATE TABLE subscriptions (
    subscription_id INTEGER PRIMARY KEY,
    account_id      INTEGER REFERENCES accounts(account_id),
    plan            TEXT,
    seats           INTEGER,
    mrr             NUMERIC(12,2),
    start_date      DATE,
    end_date        DATE,
    movement        TEXT,
    status          TEXT
);

-- ---- Fact: monthly account snapshot (engagement + recurring revenue) -------
CREATE TABLE monthly_account_metrics (
    account_id   INTEGER REFERENCES accounts(account_id),
    month        CHAR(7),              -- 'YYYY-MM'
    plan         TEXT,
    seats        INTEGER,
    mrr          NUMERIC(12,2),
    active_users INTEGER,
    total_events INTEGER,
    is_active    SMALLINT,
    movement     TEXT,
    PRIMARY KEY (account_id, month)
);

-- ---- Fact: monthly feature usage (long format) ----------------------------
CREATE TABLE feature_usage_monthly (
    account_id   INTEGER REFERENCES accounts(account_id),
    month        CHAR(7),
    feature      TEXT,                 -- Projects/Tasks/Dashboards/Automations/Integrations/Reports
    active_users INTEGER,
    events       INTEGER
);

-- ---- Fact: support tickets -------------------------------------------------
CREATE TABLE support_tickets (
    ticket_id        INTEGER PRIMARY KEY,
    account_id       INTEGER REFERENCES accounts(account_id),
    created_date     DATE,
    category         TEXT,
    priority         TEXT,             -- Low/Medium/High/Urgent
    resolution_hours NUMERIC(6,1),
    csat_score       SMALLINT,         -- 1..5
    status           TEXT
);

-- ---- Load from CSV (psql \copy example) -----------------------------------
-- \copy accounts               FROM 'accounts.csv'               CSV HEADER;
-- \copy users                  FROM 'users.csv'                  CSV HEADER;
-- \copy subscriptions          FROM 'subscriptions.csv'          CSV HEADER;
-- \copy monthly_account_metrics FROM 'monthly_account_metrics.csv' CSV HEADER;
-- \copy feature_usage_monthly  FROM 'feature_usage_monthly.csv'  CSV HEADER;
-- \copy support_tickets        FROM 'support_tickets.csv'        CSV HEADER;

-- Helpful indexes for the analytical queries
CREATE INDEX idx_mam_month   ON monthly_account_metrics(month);
CREATE INDEX idx_mam_account ON monthly_account_metrics(account_id);
CREATE INDEX idx_users_acct  ON users(account_id);
CREATE INDEX idx_subs_acct   ON subscriptions(account_id);
CREATE INDEX idx_tickets_acct ON support_tickets(account_id);

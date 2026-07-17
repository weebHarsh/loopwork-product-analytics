-- ============================================================================
--  Loopwork · Product Analytics — 12 interview-grade analytical queries
--  Demonstrates: CTEs, window functions (LAG/LEAD/ROW_NUMBER/RANK), cohorts,
--  funnels, retention, MRR waterfall, segmentation. PostgreSQL dialect.
--  Each block answers a product question a PM/analyst would actually ask.
-- ============================================================================


-- ---------------------------------------------------------------------------
-- Q1. NORTH-STAR TREND: Monthly Active Accounts (MAA) & MRR over time
--     "Is the product growing in usage and revenue?"
-- ---------------------------------------------------------------------------
SELECT
    month,
    COUNT(*) FILTER (WHERE is_active = 1)            AS active_accounts,
    SUM(active_users)                                AS active_users,
    SUM(mrr)                                          AS mrr,
    ROUND(SUM(mrr) / NULLIF(COUNT(*) FILTER (WHERE is_active=1),0), 2) AS arpa
FROM monthly_account_metrics
GROUP BY month
ORDER BY month;


-- ---------------------------------------------------------------------------
-- Q2. ACTIVATION FUNNEL: signup -> activated user -> within 14 days
--     "How many new users reach the 'aha' moment, and how fast?"
-- ---------------------------------------------------------------------------
WITH funnel AS (
    SELECT
        COUNT(*)                                                   AS signed_up,
        COUNT(*) FILTER (WHERE is_activated = 1)                   AS activated,
        COUNT(*) FILTER (WHERE is_activated = 1
              AND activation_date <= signup_date + INTERVAL '7 day') AS activated_7d
    FROM users
)
SELECT
    signed_up,
    activated,
    ROUND(100.0 * activated  / NULLIF(signed_up,0), 1)  AS activation_rate_pct,
    activated_7d,
    ROUND(100.0 * activated_7d / NULLIF(signed_up,0), 1) AS activation_7d_pct
FROM funnel;


-- ---------------------------------------------------------------------------
-- Q3. COHORT RETENTION MATRIX (monthly cohorts x tenure month)
--     Classic triangle: % of a signup cohort still active N months later.
-- ---------------------------------------------------------------------------
WITH cohort AS (           -- assign each account its signup-month cohort
    SELECT account_id, TO_CHAR(signup_date, 'YYYY-MM') AS cohort_month
    FROM accounts
),
activity AS (              -- months where the account was active
    SELECT m.account_id, c.cohort_month, m.month,
           (EXTRACT(YEAR  FROM TO_DATE(m.month,'YYYY-MM')) * 12 + EXTRACT(MONTH FROM TO_DATE(m.month,'YYYY-MM')))
         - (EXTRACT(YEAR  FROM TO_DATE(c.cohort_month,'YYYY-MM')) * 12 + EXTRACT(MONTH FROM TO_DATE(c.cohort_month,'YYYY-MM'))) AS tenure_month
    FROM monthly_account_metrics m
    JOIN cohort c USING (account_id)
    WHERE m.is_active = 1
),
sizes AS (SELECT cohort_month, COUNT(*) AS cohort_size FROM cohort GROUP BY cohort_month)
SELECT
    a.cohort_month,
    s.cohort_size,
    a.tenure_month,
    COUNT(DISTINCT a.account_id)                                          AS retained,
    ROUND(100.0 * COUNT(DISTINCT a.account_id) / s.cohort_size, 1)        AS retention_pct
FROM activity a
JOIN sizes s USING (cohort_month)
WHERE a.tenure_month BETWEEN 0 AND 12
GROUP BY a.cohort_month, s.cohort_size, a.tenure_month
ORDER BY a.cohort_month, a.tenure_month;


-- ---------------------------------------------------------------------------
-- Q4. MRR WATERFALL (new / expansion / contraction / churn) by month
--     Uses LAG() to compare each account's MRR to the prior month.
-- ---------------------------------------------------------------------------
WITH m AS (
    SELECT account_id, month, mrr,
           LAG(mrr)  OVER (PARTITION BY account_id ORDER BY month) AS prev_mrr,
           LAG(month) OVER (PARTITION BY account_id ORDER BY month) AS prev_month
    FROM monthly_account_metrics
),
classified AS (
    SELECT month,
        CASE
            WHEN prev_mrr IS NULL AND mrr > 0                THEN 'new'
            WHEN mrr > prev_mrr                              THEN 'expansion'
            WHEN mrr < prev_mrr AND mrr > 0                  THEN 'contraction'
            WHEN mrr = 0 AND prev_mrr > 0                    THEN 'churn'
            ELSE 'flat'
        END AS movement_type,
        mrr - COALESCE(prev_mrr,0) AS delta
    FROM m
)
SELECT month,
    SUM(delta) FILTER (WHERE movement_type='new')         AS new_mrr,
    SUM(delta) FILTER (WHERE movement_type='expansion')   AS expansion_mrr,
    SUM(delta) FILTER (WHERE movement_type='contraction') AS contraction_mrr,
    SUM(delta) FILTER (WHERE movement_type='churn')       AS churned_mrr,
    SUM(delta)                                            AS net_new_mrr
FROM classified
GROUP BY month
ORDER BY month;


-- ---------------------------------------------------------------------------
-- Q5. LOGO & REVENUE CHURN by month
--     Net Revenue Retention (NRR) is the metric investors care about most.
-- ---------------------------------------------------------------------------
WITH mo AS (
    SELECT month,
           SUM(mrr) AS mrr,
           LAG(SUM(mrr)) OVER (ORDER BY month) AS prev_mrr
    FROM monthly_account_metrics
    GROUP BY month
),
churn AS (          -- MRR lost to accounts that went to 0 this month
    SELECT m.month, SUM(m.prev_mrr) AS churned_mrr
    FROM (
        SELECT account_id, month, mrr,
               LAG(mrr) OVER (PARTITION BY account_id ORDER BY month) AS prev_mrr
        FROM monthly_account_metrics
    ) m
    WHERE m.mrr = 0 AND m.prev_mrr > 0
    GROUP BY m.month
)
SELECT mo.month, mo.mrr, mo.prev_mrr, COALESCE(c.churned_mrr,0) AS gross_mrr_churn,
       ROUND(100.0 * (mo.mrr) / NULLIF(mo.prev_mrr,0), 1) AS net_revenue_retention_pct
FROM mo LEFT JOIN churn c USING (month)
ORDER BY mo.month;


-- ---------------------------------------------------------------------------
-- Q6. CHURN DRIVERS: churn rate by signup plan, company size, activation
--     "Which segments retain, and which leak?"
-- ---------------------------------------------------------------------------
WITH churned AS (
    SELECT DISTINCT account_id FROM subscriptions WHERE status = 'churned'
),
acct_act AS (       -- account activated if any user activated
    SELECT account_id, MAX(is_activated) AS account_activated
    FROM users GROUP BY account_id
)
SELECT
    a.plan_at_signup,
    a.company_size,
    CASE WHEN aa.account_activated = 1 THEN 'Activated' ELSE 'Not activated' END AS activation,
    COUNT(*)                                                          AS accounts,
    COUNT(ch.account_id)                                             AS churned,
    ROUND(100.0 * COUNT(ch.account_id) / COUNT(*), 1)                AS churn_rate_pct
FROM accounts a
LEFT JOIN churned  ch ON ch.account_id = a.account_id
LEFT JOIN acct_act aa ON aa.account_id = a.account_id
GROUP BY a.plan_at_signup, a.company_size, activation
ORDER BY churn_rate_pct DESC;


-- ---------------------------------------------------------------------------
-- Q7. FEATURE ADOPTION vs RETENTION
--     Do accounts that adopt more features churn less? (the "power feature" test)
-- ---------------------------------------------------------------------------
WITH breadth AS (
    SELECT account_id, COUNT(DISTINCT feature) AS features_used
    FROM feature_usage_monthly GROUP BY account_id
),
churned AS (SELECT DISTINCT account_id FROM subscriptions WHERE status='churned')
SELECT
    b.features_used,
    COUNT(*)                                              AS accounts,
    ROUND(100.0 * COUNT(ch.account_id) / COUNT(*), 1)     AS churn_rate_pct
FROM breadth b
LEFT JOIN churned ch USING (account_id)
GROUP BY b.features_used
ORDER BY b.features_used;


-- ---------------------------------------------------------------------------
-- Q8. TOP FEATURES by usage, ranked, with share of total (window RANK + %)
-- ---------------------------------------------------------------------------
SELECT
    feature,
    SUM(events)                                                  AS total_events,
    RANK() OVER (ORDER BY SUM(events) DESC)                      AS usage_rank,
    ROUND(100.0 * SUM(events) / SUM(SUM(events)) OVER (), 1)     AS pct_of_total
FROM feature_usage_monthly
GROUP BY feature
ORDER BY total_events DESC;


-- ---------------------------------------------------------------------------
-- Q9. SUPPORT EXPERIENCE -> CHURN link
--     Compare churn for accounts with low CSAT vs healthy accounts.
-- ---------------------------------------------------------------------------
WITH acct_csat AS (
    SELECT account_id,
           AVG(csat_score)                                    AS avg_csat,
           COUNT(*)                                           AS tickets,
           COUNT(*) FILTER (WHERE priority IN ('High','Urgent')) AS urgent_tickets
    FROM support_tickets GROUP BY account_id
),
churned AS (SELECT DISTINCT account_id FROM subscriptions WHERE status='churned')
SELECT
    CASE WHEN avg_csat < 3 THEN 'Low CSAT (<3)'
         WHEN avg_csat < 4 THEN 'Mid CSAT (3-4)'
         ELSE 'High CSAT (4+)' END                            AS csat_band,
    COUNT(*)                                                  AS accounts,
    ROUND(AVG(tickets),1)                                     AS avg_tickets,
    ROUND(100.0 * COUNT(ch.account_id) / COUNT(*), 1)         AS churn_rate_pct
FROM acct_csat ac
LEFT JOIN churned ch USING (account_id)
GROUP BY csat_band
ORDER BY churn_rate_pct DESC;


-- ---------------------------------------------------------------------------
-- Q10. ACCOUNT HEALTH SCORE & RANKING (window ROW_NUMBER / NTILE)
--      Composite of engagement + tenure + support, quartiled for a watchlist.
-- ---------------------------------------------------------------------------
WITH latest AS (               -- most recent month per account
    SELECT account_id, month, active_users, total_events, mrr, is_active,
           ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY month DESC) AS rn
    FROM monthly_account_metrics
),
csat AS (SELECT account_id, AVG(csat_score) AS avg_csat FROM support_tickets GROUP BY account_id)
SELECT
    l.account_id,
    a.account_name,
    a.plan_at_signup,
    l.mrr,
    l.active_users,
    l.total_events,
    ROUND(COALESCE(c.avg_csat,4),1)                                   AS avg_csat,
    NTILE(4) OVER (ORDER BY (l.total_events * 0.6 + l.active_users*10
                             + COALESCE(c.avg_csat,4)*20)) AS health_quartile
FROM latest l
JOIN accounts a USING (account_id)
LEFT JOIN csat c USING (account_id)
WHERE l.rn = 1 AND l.is_active = 1
ORDER BY health_quartile, l.mrr DESC
LIMIT 100;


-- ---------------------------------------------------------------------------
-- Q11. CHANNEL QUALITY: which acquisition channels bring accounts that stick?
--      Combines volume, activation, retention and revenue per channel.
-- ---------------------------------------------------------------------------
WITH churned AS (SELECT DISTINCT account_id FROM subscriptions WHERE status='churned'),
acct_act AS (SELECT account_id, MAX(is_activated) AS activated FROM users GROUP BY account_id),
cur_mrr AS (
    SELECT account_id, mrr FROM (
        SELECT account_id, mrr, ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY month DESC) rn
        FROM monthly_account_metrics WHERE is_active=1
    ) t WHERE rn=1
)
SELECT
    a.acquisition_channel,
    COUNT(*)                                                    AS accounts,
    ROUND(100.0*AVG(aa.activated),1)                            AS activation_pct,
    ROUND(100.0*COUNT(ch.account_id)/COUNT(*),1)                AS churn_pct,
    ROUND(SUM(cm.mrr),0)                                        AS active_mrr
FROM accounts a
LEFT JOIN churned  ch USING (account_id)
LEFT JOIN acct_act aa USING (account_id)
LEFT JOIN cur_mrr  cm USING (account_id)
GROUP BY a.acquisition_channel
ORDER BY active_mrr DESC;


-- ---------------------------------------------------------------------------
-- Q12. EXPANSION LEADERBOARD: accounts with biggest MRR growth since signup
--      (first vs latest active MRR, ranked)
-- ---------------------------------------------------------------------------
WITH ordered AS (
    SELECT account_id, month, mrr,
           FIRST_VALUE(mrr) OVER (PARTITION BY account_id ORDER BY month
                    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS first_mrr,
           LAST_VALUE(mrr)  OVER (PARTITION BY account_id ORDER BY month
                    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS last_mrr
    FROM monthly_account_metrics
)
SELECT DISTINCT a.account_name, a.plan_at_signup,
       o.first_mrr, o.last_mrr,
       (o.last_mrr - o.first_mrr)                              AS mrr_growth,
       ROUND(100.0*(o.last_mrr - o.first_mrr)/NULLIF(o.first_mrr,0),0) AS growth_pct
FROM ordered o
JOIN accounts a USING (account_id)
WHERE o.last_mrr > o.first_mrr AND o.first_mrr > 0
ORDER BY mrr_growth DESC
LIMIT 25;

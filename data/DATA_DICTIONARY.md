# Loopwork — Data Dictionary

Fictional B2B SaaS (team collaboration / project management). 24 months of
history: **Jul 2024 – Jun 2026**. 1,500 accounts, ~11,800 users. All data is
synthetic and generated with deliberate, documented signal (see `generate_data.py`).

## Grain & relationships
```
accounts (1) ──< users (many)
accounts (1) ──< subscriptions (many, SCD periods)
accounts (1) ──< monthly_account_metrics (many, 1 per month)
accounts (1) ──< feature_usage_monthly (many, 1 per month per feature)
accounts (1) ──< support_tickets (many)
```
Join key everywhere: **account_id**. Star schema: `accounts`/`users` are
dimensions; `monthly_account_metrics`, `feature_usage_monthly`,
`subscriptions`, `support_tickets` are facts.

## accounts.csv — 1 row per customer company
| column | type | notes |
|---|---|---|
| account_id | int | PK |
| account_name | text | company name |
| industry | text | 10 industries |
| country | text | 10 countries |
| company_size | text | 1-10, 11-50, 51-200, 201-1000, 1000+ |
| acquisition_channel | text | Organic Search, Paid Search, Content/Blog, Referral, Social, Outbound Sales, Partner, Events |
| signup_date | date | account creation |
| plan_at_signup | text | Free / Pro / Business / Enterprise |

## users.csv — 1 row per user (many per account)
| column | type | notes |
|---|---|---|
| user_id | int | PK |
| account_id | int | FK |
| signup_date | date | user creation |
| role | text | Admin / Member / Viewer |
| is_activated | 0/1 | reached "aha" (create project + invite) within 14 days |
| activation_date | date | blank if never activated |

## subscriptions.csv — SCD-style subscription periods (MRR movements)
| column | type | notes |
|---|---|---|
| subscription_id | int | PK |
| account_id | int | FK |
| plan | text | plan during the period |
| seats | int | licensed seats |
| mrr | numeric | seats × per-seat price (Free 0, Pro 12, Business 22, Enterprise 38) |
| start_date | date | period start |
| end_date | date | period end; **blank = currently active** |
| movement | text | new / expansion / contraction |
| status | text | active / changed / churned |

## monthly_account_metrics.csv — monthly snapshot (engagement + revenue)
| column | type | notes |
|---|---|---|
| account_id | int | FK |
| month | char(7) | 'YYYY-MM' |
| plan | text | plan that month |
| seats | int | seats that month |
| mrr | numeric | recurring revenue that month (0 on the churn month) |
| active_users | int | active users that month |
| total_events | int | product events that month |
| is_active | 0/1 | active that month (0 = churn snapshot) |
| movement | text | new / renewal / expansion / contraction / churn |

## feature_usage_monthly.csv — long format, 1 row per account-month-feature
| column | type | notes |
|---|---|---|
| account_id | int | FK |
| month | char(7) | 'YYYY-MM' |
| feature | text | Projects, Tasks, Dashboards, Automations, Integrations, Reports |
| active_users | int | users touching that feature |
| events | int | feature events |

## support_tickets.csv — 1 row per ticket
| column | type | notes |
|---|---|---|
| ticket_id | int | PK |
| account_id | int | FK |
| created_date | date | |
| category | text | Bug, How-to, Billing, Feature Request, Onboarding, Integration |
| priority | text | Low / Medium / High / Urgent |
| resolution_hours | numeric | time to resolve |
| csat_score | 1–5 | customer satisfaction |
| status | text | Resolved / Closed / Open |

## Built-in analytical signal (what the data is designed to reveal)
- **Cohort retention** decays ~93% → ~52% over 12 months (monthly signup cohorts).
- **Churn drivers**: Free ≈ 56% vs Enterprise ≈ 27%; SMB churns more than mid-market; non-activated churn far higher.
- **Activation**: ~70% user-level activation; strongly tied to downstream retention.
- **Feature breadth ↔ retention**: 1 feature ≈ 65% churn → 6 features ≈ 25% churn (the "power-feature" story).
- **Support ↔ churn**: low-CSAT / urgent-heavy accounts churn more.
- **MRR waterfall**: healthy new + expansion, small contraction, visible churn; **NRR ≈ 105–107%**.
- **Seasonality**: signups stronger in Q1/Q3, dip in December; overall MRR grows ~$5.7K → ~$374K.

# Loopwork — Product Analytics Portfolio Project

An end-to-end **product analytics case study** built on a fictional B2B SaaS. Everything here —
the company, the customers, the numbers — is **synthetic and self-built**, which is the point:
the dataset was designed so that real analytical signal (churn drivers, activation lift,
expansion patterns) is discoverable with production-grade SQL and BI work.

> **Loopwork** is a fictional team-collaboration SaaS (think projects + tasks + dashboards).
> Dataset: 1,500 accounts · ~11,800 users · 24 months (Jul 2024 – Jun 2026) · seed-reproducible (42).

## Headline results (all validated in PostgreSQL)

| Metric | Value |
|---|---|
| MRR (final month) | **$374K** (from $5.7K — 24-month ramp) |
| Active accounts | **875** |
| User activation rate | **69.5%** |
| Net revenue retention | **~106%** |
| Logo churn (lifetime) | **41.7%** — Free plan 56% vs Enterprise 27% |
| Feature-breadth effect | churn **64.8% → 24.5%** as feature adoption goes 1 → 6 |

## What's in here

```
data/       6 CSVs + data dictionary + seed-reproducible Python generator (star schema on account_id)
sql/        PostgreSQL DDL + 12 analysis queries (cohort retention triangle, MRR waterfall,
            NRR, churn drivers, NTILE health scoring, expansion leaderboard — CTEs & window functions)
validation/ Query outputs recorded as the single source of truth for every dashboard number
tableau/    3-dashboard build docs, SQL extracts, published-dashboard links & screenshots
powerbi/    Complete Power BI build pack: model spec + copy-paste DAX measure set
agile/      How the project was run: 24-issue Jira backlog (CSV import), 7 Confluence pages
            (PRD, metrics glossary, dashboard spec, sprint plan, retro, runbook)
mockup/     Target dashboard design the Tableau build reproduces
```

## The three dashboards

1. **Executive Overview** — KPI cards, MRR trend + active accounts, MRR waterfall, churn by plan, feature mix
2. **Retention & Cohorts** — cohort retention triangle, NRR trend, activation funnel, channel quality
3. **Churn Drivers & Account Health** — drivers matrix (plan × size × activation), feature-breadth curve, CSAT→churn, health-score watchlist, expansion leaderboard

*Tableau Public links: see [`tableau/URLS.md`](tableau/URLS.md).*

## Method notes worth stealing

- **SQL-first BI:** heavy aggregation (cohort triangles, NTILE quartiles, waterfalls) is done
  once in PostgreSQL, validated, then rendered in the BI layer — every dashboard tile has a
  SQL twin it must match.
- **Metric definitions are product decisions:** the repo deliberately measures logo churn four
  ways (lifetime 41.7%, within-12-months 36.8%, cohort-eligible 46.4%, trailing-12-month 41.2%)
  — the planted "churn mismatch" bug in the backlog is the interview talking point.
- **Run like a real project:** the backlog, sprint plan, PRD, and retro in `agile/` are the
  actual working artifacts of building this, not decoration.

## Reproduce it

```bash
createdb loopwork
psql -d loopwork -f sql/01_schema.sql
cd data && psql -d loopwork -c "\copy accounts FROM 'accounts.csv' CSV HEADER" # …repeat per table
psql -d loopwork -f sql/02_analysis_queries.sql
# or regenerate the dataset from scratch (identical, seed 42):
python3 data/generate_data.py
```

---

*Built by [Harsh Thapliyal](https://www.linkedin.com/in/harshthapliyal/) ·
[Portfolio](https://harsh-thapliyal.vercel.app) · Synthetic data — no real company,
customer, or vendor data anywhere in this repository.*

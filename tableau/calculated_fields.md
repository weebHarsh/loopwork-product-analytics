# Loopwork — Tableau Build Doc (3 Dashboards)

Complete field-by-field build instructions. Every number cross-checks against
`validation/expected_results.md` (Phase-0 SQL runs). Views bind to one of two data sources:

- **`Loopwork Raw`** — the six CSVs in `data/`, related (not joined) on `account_id`.
- **`Loopwork SQL Extracts`** — the pre-aggregated `tableau/extracts/q*.csv` files
  (one table each, no relationships). SQL-first is deliberate: the heavy lifting
  (cohort triangle, waterfall, NTILE health score) is done in PostgreSQL —
  see `sql/02_analysis_queries.sql` — and Tableau renders the result. This is a
  legitimate production pattern and an interview talking point.

---

## 0. Data source setup

### Loopwork Raw
1. Connect → Text file → `data/accounts.csv`.
2. Drag in the other five CSVs; create **relationships** on `account_id`:
   accounts ↔ users, accounts ↔ monthly_account_metrics,
   accounts ↔ feature_usage_monthly, accounts ↔ support_tickets, accounts ↔ subscriptions.
3. Calculated field on the data source:
   ```
   // Metric Month  (month arrives as text 'YYYY-MM')
   DATE(LEFT([Month],4) + "-" + RIGHT([Month],2) + "-01")
   ```

### Loopwork SQL Extracts
Connect → Text file → any `tableau/extracts/q*.csv`, then add the rest as
independent tables (New Union/logical tables not needed — each view uses one table).
Convert `month`/`cohort_month` text columns with the same `Metric Month` pattern where present.

### Core calculated fields (Loopwork Raw)
```
// Activation Rate
SUM([Is Activated]) / COUNT([User Id])

// Churned Account Flag   (LOD, from subscriptions)
{ FIXED [Account Id] : MAX(IF [Status] = 'churned' THEN 1 ELSE 0 END) }

// Logo Churn Rate (lifetime — matches the 41.7% KPI; see validation note)
SUM([Churned Account Flag]) / COUNTD([Account Id])
   → build as: COUNTD(IF [Churned Account Flag] = 1 THEN [Account Id] END) / COUNTD([Account Id])

// Latest Month flag (for KPI cards)
[Metric Month] = { MAX([Metric Month]) }

// MRR MoM growth (table calc)
(SUM([Mrr]) - LOOKUP(SUM([Mrr]), -1)) / LOOKUP(SUM([Mrr]), -1)
```

> **Churn definition note:** the 41.7% card is **lifetime logo churn**
> (625 of 1,500 accounts ever churned). Alternate reads: 36.8% within-12-months-of-signup,
> 46.4% cohort-eligible 12-month churn, 41.2% trailing-12-month. Label the card
> "Logo Churn (lifetime)" and put the alternates in the tooltip.

---

## Dashboard 1 — Executive Overview  *(audience: leadership monthly review)*

Rebuilds `mockup/dashboard_mockup.png`. Source: **Loopwork Raw** except the waterfall.

| # | View | Build | Expected check |
|---|------|-------|----------------|
| 1.1 | KPI: MRR | SUM([Mrr]) filtered to Latest Month = True (from monthly_account_metrics) | **$374,074** |
| 1.2 | KPI: Active Accounts | COUNTD([Account Id]) where [Is Active]=1, Latest Month | **875** |
| 1.3 | KPI: Activation Rate | Activation Rate calc (users table) | **69.5%** |
| 1.4 | KPI: Logo Churn (lifetime) | Logo Churn Rate calc | **41.7%** |
| 1.5 | MRR trend + Active Accounts | Columns: MONTH([Metric Month]); Rows: SUM([Mrr]); dual axis: COUNTD active accounts as bars; synchronize off | Jun-26 point = 374,074 / 875 |
| 1.6 | MRR waterfall | Source: extract `q04_mrr_waterfall…csv`. Columns: month; Rows: Gantt bar with running total of net; color by movement (new/expansion/contraction/churn). Simpler alt: stacked bars of the four movement columns | Rows sum to Q4 extract |
| 1.7 | Churn by signup plan | Rows: [Plan at Signup]; Columns: churn % (churned flag ÷ accounts), sort desc | Free ≈ 56%, Enterprise ≈ 27% |
| 1.8 | Feature usage mix | Source: feature_usage_monthly. Rows: [Feature]; Columns: SUM([Events]) (or usage col), sort desc | Matches Q8 ranking |

Filters (apply to all views using Loopwork Raw): Plan at Signup, Company Size, Country, Metric Month range.

## Dashboard 2 — Retention & Cohorts  *(audience: PM / analyst retention review)*

Source: **Loopwork SQL Extracts** (except 2.3).

| # | View | Build | Expected check |
|---|------|-------|----------------|
| 2.1 | Cohort retention triangle | Source `q03_cohort_retention…csv`. Rows: cohort_month; Columns: tenure_month; Color: retention_pct (red→green diverging, center ~70); text mark retention_pct | Tenure-0 col = 100; decays ~93→52 over 12 mo |
| 2.2 | NRR trend | Source `q05_logo_revenue_churn…csv`. Line: net_revenue_retention_pct by month; reference line at 100 | Recent months 105.7–106.9 |
| 2.3 | Activation funnel | Source: Loopwork Raw users. Bars: signed up → activated → activated ≤7d (three measures as bar-in-bar or steps) | 11,836 → 8,223 (69.5%) → 6,920 (58.5%) |
| 2.4 | Channel quality | Source `q11_channel_quality…csv`. Scatter: activation/retention metric vs churn or LTV proxy by acquisition_channel; label channels | 8 channels |

## Dashboard 3 — Churn Drivers & Account Health  *(audience: CS leadership / early warning)*

Source: **Loopwork SQL Extracts**.

| # | View | Build | Expected check |
|---|------|-------|----------------|
| 3.1 | Churn drivers matrix | `q06_churn_drivers…csv`. Rows: plan_at_signup + activation; Columns: company_size; Color+text: churn_rate_pct (heatmap) | Worst cell ≈ 70% (Business/1-10/Not activated) |
| 3.2 | Feature breadth vs churn | `q07_feature_adoption…csv`. Line: churn_rate_pct by features_used | 64.8 → 24.5 |
| 3.3 | CSAT → churn | `q09_support_experience…csv`. Bars: churn rate by CSAT band | 3 bands, monotonic |
| 3.4 | Health-score watchlist | `q10_account_health…csv`. Table/highlight-table: bottom-quartile (NTILE 4) accounts, health score ascending, top 20 | 100 rows in extract |
| 3.5 | Expansion leaderboard | `q12_expansion_leaderboard…csv`. Bars: MRR growth since signup, top accounts | 25 rows |

---

## Assembly & publish

1. Dashboard size: Automatic (or 1400×900 fixed for pixel-stable screenshots).
2. Titles: "Loopwork · Executive Overview", "Loopwork · Retention & Cohorts",
   "Loopwork · Churn Drivers & Account Health". Subtitle each:
   *"Fictional B2B SaaS — synthetic dataset (1,500 accounts, 24 months), generated & analyzed in PostgreSQL."*
3. Filters docked left; consistent color palette (blue seq + red/green diverging for heatmaps).
4. **Publish** (user-only): File → Save to Tableau Public As… (sign-in required).
   Workbook name: `Loopwork Product Analytics`. Record the three URLs in `tableau/URLS.md`.
5. Screenshot each dashboard full-size → `tableau/screenshots/`.

## Verification checklist
- [ ] Every KPI card equals `validation/expected_results.md`.
- [ ] Cohort triangle row for 2024-07 matches q03 extract values.
- [ ] Filters cross-apply on Dashboard 1; extracts dashboards filter locally only (documented).
- [ ] Published dashboards load logged-out (incognito) and on mobile layout preview.

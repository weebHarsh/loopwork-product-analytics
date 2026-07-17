# Loopwork — Power BI Build Pack

A complete, ready-to-execute spec for the Power BI version of the Loopwork analytics suite.

> **Platform reality (honest constraint):** Power BI Desktop is **Windows-only** —
> it cannot run on macOS, and the free Power BI Service rejects personal
> (gmail) addresses. This pack front-loads all the thinking so the actual build
> is a ~2–3 hour mechanical exercise on any Windows machine.
>
> **Execution options**
> 1. **Recommended:** any available Windows machine (work laptop, friend's PC,
>    library) — install free Power BI Desktop, follow this guide, export PDF +
>    screenshots, commit the .pbix back to this repo.
> 2. Windows 11 ARM evaluation VM via [UTM](https://mac.getutm.app/) on Apple
>    Silicon (free, ~30 GB disk) — Power BI Desktop runs on Win11 ARM.
> 3. ~~Microsoft Fabric trial~~ — requires a work/school email domain; not
>    recommended.
>
> Until executed, this project's honest claim is: *"Power BI data model + DAX
> implementation spec"* — the pack itself demonstrates DAX fluency.

## 1. Data import

Get Data → Text/CSV for all six files in `data/`:
`accounts.csv`, `users.csv`, `subscriptions.csv`, `monthly_account_metrics.csv`,
`feature_usage_monthly.csv`, `support_tickets.csv`.

Power Query transforms:
- `monthly_account_metrics`: add column `MonthStart = Date.FromText([month] & "-01")` (type Date).
- `feature_usage_monthly`: same `MonthStart` pattern.
- `subscriptions`: ensure `start_date`/`end_date` typed as Date.
- Optional (SQL-first pattern): also import `tableau/extracts/q03_cohort_retention_matrix*.csv`
  for the cohort page and `q04_mrr_waterfall*.csv` for the waterfall — the heavy
  aggregation is already validated in PostgreSQL.

## 2. Model (star schema on account_id)

```
              ┌──────────────┐
              │   Calendar    │  (CALENDARAUTO, marked as date table)
              └──────┬───────┘
                     │ 1:*  Calendar[Date] → monthly_account_metrics[MonthStart]
┌──────────┐   ┌─────┴──────────────────┐
│ accounts │1:*│ monthly_account_metrics │
│ (dim)    ├──►└────────────────────────┘
│          │1:*  users (dim/fact hybrid)
│          │1:*  subscriptions
│          │1:*  feature_usage_monthly
│          │1:*  support_tickets
└──────────┘
```

- All relationships single-direction, one-to-many from `accounts[account_id]`.
- Inactive relationship: `Calendar[Date] → subscriptions[end_date]`
  (activated via USERELATIONSHIP in the churn measures).
- Create `Calendar = CALENDARAUTO()`; mark as date table.

## 3. Measures

Copy every measure from [`dax_measures.txt`](./dax_measures.txt) into a
dedicated `_Measures` table. Validated expected values (from
`validation/expected_results.md`):

| Measure (filter context) | Expected |
|---|---|
| Total MRR (Jun 2026) | **374,074** |
| Active Accounts (Jun 2026) | **875** |
| Activation Rate | **69.5%** |
| Logo Churn Rate (Lifetime) | **41.7%** |
| NRR % (recent months) | **105.7–106.9%** |

## 4. Report pages (mirror the Tableau suite)

### Page 1 — Executive Overview
- 4 KPI cards: `[Total MRR]`, `[Active Accounts]`, `[Activation Rate]`, `[Logo Churn Rate (Lifetime)]`
  (cards filtered to latest month via a relative-date filter where applicable).
- Line + clustered column combo: `[Total MRR]` line, `[Active Accounts]` columns, by `Calendar[Date]` (month).
- Waterfall visual: category = movement, y = MRR movement measures
  (`[New Business MRR]`, `[Expansion MRR]`, `[Contraction MRR]`, `[Churned MRR]`) by month — or the q04 extract.
- Bar: churn rate by `accounts[plan_at_signup]`, sorted desc.
- Bar: feature usage mix from `feature_usage_monthly`.

### Page 2 — Retention & Cohorts
- Matrix: rows = cohort month, columns = tenure month, values = retention % —
  conditional formatting (background color scale red→green) to make the triangle heatmap.
  Prefer the imported q03 extract for exact parity with SQL.
- Line: `[NRR %]` by month with a constant line at 100%.
- Funnel visual: signed up → activated → activated ≤7 days (11,836 → 8,223 → 6,920).
- Scatter: acquisition channel quality (churn % vs activation %, size = accounts).

### Page 3 — Churn Drivers & Account Health
- Matrix heatmap: plan × company size × activation → churn % (q06 pattern).
- Line: churn % by feature breadth (1–6 features: 64.8% → 24.5%).
- Bar: churn by CSAT band.
- Table: bottom-quartile health-score watchlist ([Health Score], conditional data bars).
- Bar: expansion leaderboard (top MRR growth since signup).

Slicers on every page (synced): Plan, Company Size, Country, Date range.

## 5. Finish & export

1. Theme: single accent color + red/green diverging only for heatmaps; title each page
   "Loopwork · <page>" with the subtitle
   *"Fictional B2B SaaS — synthetic dataset (1,500 accounts, 24 months)."*
2. File → Export → PDF for the repo (`powerbi/Loopwork_PowerBI_Report.pdf`).
3. Save `Loopwork_Product_Analytics.pbix` into `powerbi/`.
4. Screenshots of each page → `powerbi/screenshots/`.

## 6. Verification checklist
- [ ] Every measure matches the table in §3.
- [ ] Cohort matrix row 2024-07 equals the q03 extract.
- [ ] Slicers sync across all three pages.
- [ ] PDF export renders all visuals without truncation.

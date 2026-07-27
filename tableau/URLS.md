# Loopwork — Published Dashboards

(Links added after Tableau Public publish)

- Executive Overview: https://public.tableau.com/app/profile/harsh.thapliyal/viz/LoopworkProductAnalytics-ExecutiveOverview/ExecutiveOverview
  - Published 2026-07-20, updated 2026-07-21, workbook title "Loopwork Product Analytics - Executive Overview"
  - COMPLETE — all 8 sub-views (1.1-1.8) per calculated_fields.md Dashboard 1 spec, live and validated against `validation/expected_results.md`:
    - 4 KPI cards: MRR $374,074.00, Active Accounts 875, Activation Rate 69.5%, Logo Churn (lifetime) 41.7%
    - 1.5 MRR trend + Active Accounts dual-axis combo chart (line + bar, 24 months, June 2024 - June 2026)
    - 1.6 MRR waterfall — stacked bar (New/Expansion/Contraction/Churned Mrr) sourced from q04 extract as a second data source; SUM of measure values cross-checks exactly to $374,074 total MRR
    - 1.7 Churn by signup plan (sorted, labeled): Free 56.22%, Pro 37.25%, Business 32.90%, Enterprise 26.60%
    - 1.8 Feature usage mix (sorted desc): Reports > Integrations > Projects > Dashboards > Automations > Tasks (~21-24K active users each)
  - Dashboard-wide filters (Plan/Company Size/Country/Month range) not yet added — nice-to-have, not blocking
- Retention & Cohorts: same public URL as above (second dashboard tab within the "Loopwork Product Analytics - Executive Overview" workbook — Tableau Public multi-dashboard workbooks share one URL with tab navigation in the viz player)
  - Published 2026-07-21. 4 of 4 planned views built and validated:
    - 2.1 Cohort retention triangle heatmap (q03 extract): 234 marks, 24 cohorts, tenure-0 = 100%, decays to ~34-97% by month 12, matches `validation/expected_results.md`
    - 2.2 NRR trend (q05 extract): line + reference line at 100; settles 105-107% for mature months (2024-07/08 show extreme early-cohort values, expected — tiny denominator)
    - 2.3 Activation funnel: 2-panel bars (Funnel Signed Up = 11,836, Funnel Activated = 8,223) — exact match. Simplified from a merged 3-stage funnel after the "activated within 7 days" calculated field produced an unreliable count (2,044 vs expected 6,920); dropped rather than ship a wrong number.
    - 2.4 Channel quality (q11 extract): scatter, 8 channels sized by account volume (54-396), activation 88-98%, churn 26-46%, labeled. Axis fixed to 80-105 range for readability.
  - Dashboard 2 COMPLETE — all 4 planned views built and published.
- Churn Drivers & Account Health: same public URL as above (third dashboard tab within the "Loopwork Product Analytics - Executive Overview" workbook)
  - Published 2026-07-27. 5 of 5 planned views built and validated:
    - 3.1 Churn drivers matrix (q06 extract): Business/1-10/Not-activated = 70% (worst cell), matches `validation/expected_results.md`
    - 3.2 Feature breadth vs churn (q07 extract): 64.8% (1 feature) declining to ~24.5% (6 features), exact match
    - 3.3 CSAT vs churn (q09 extract): High CSAT 43.40%, Low CSAT 41.90%, Mid CSAT 32.50% (3 bands, sourced directly from validated extract)
    - 3.4 Health-score watchlist (q10 extract): 100 bottom-quartile accounts, ranked by MRR at risk, colored by Health Quartile
    - 3.5 Expansion leaderboard (q12 extract): 25 accounts ranked by MRR growth since signup, matches "25 rows in extract"
  - Dashboard 3 COMPLETE — all 5 planned views built and published.

**All 3 dashboards are now live and complete**, published as three tabs within one Tableau Public workbook at the URL above.

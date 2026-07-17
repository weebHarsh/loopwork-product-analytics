# Loopwork — Validated Query Results (Phase 0)

Run against local Postgres `loopwork` DB loaded from the canonical CSVs (seed 42).

## -- Q1. NORTH-STAR TREND: Monthly Active Accounts (MAA) & MRR over time

Rows: 24 — extract: `tableau/extracts/q01_north_star_trend_monthly_active_accounts.csv`

```csv
month,active_accounts,active_users,mrr,arpa
2024-07,41,192,5662.00,138.10
2024-08,71,395,13250.00,186.62
2024-09,119,729,34956.00,293.75
2024-10,159,958,51906.00,326.45
2024-11,192,1000,55288.00,287.96
2024-12,204,1013,60458.00,296.36
2025-01,236,1237,70964.00,300.69
2025-02,283,1453,80986.00,286.17
2025-03,330,1757,96608.00,292.75
2025-04,370,1962,111296.00,300.80
2025-05,392,2106,118686.00,302.77
... (24 rows total)
```

## -- Q2. ACTIVATION FUNNEL: signup -> activated user -> within 14 days

Rows: 1 — extract: `tableau/extracts/q02_activation_funnel_signup_activated_user_.csv`

```csv
signed_up,activated,activation_rate_pct,activated_7d,activation_7d_pct
11836,8223,69.5,6920,58.5
```

## -- Q3. COHORT RETENTION MATRIX (monthly cohorts x tenure month)

Rows: 234 — extract: `tableau/extracts/q03_cohort_retention_matrix_monthly_cohorts_.csv`

```csv
cohort_month,cohort_size,tenure_month,retained,retention_pct
2024-07,44,0,41,93.2
2024-07,44,1,39,88.6
2024-07,44,2,34,77.3
2024-07,44,3,33,75.0
2024-07,44,4,32,72.7
2024-07,44,5,30,68.2
2024-07,44,6,29,65.9
2024-07,44,7,28,63.6
2024-07,44,8,28,63.6
2024-07,44,9,27,61.4
2024-07,44,10,25,56.8
... (234 rows total)
```

## -- Q4. MRR WATERFALL (new / expansion / contraction / churn) by month

Rows: 24 — extract: `tableau/extracts/q04_mrr_waterfall_new_expansion_contraction_.csv`

```csv
month,new_mrr,expansion_mrr,contraction_mrr,churned_mrr,net_new_mrr
2024-07,5662.00,,,,5662.00
2024-08,7624.00,114.00,,-150.00,7588.00
2024-09,21540.00,234.00,,-68.00,21706.00
2024-10,16100.00,1076.00,,-226.00,16950.00
2024-11,3954.00,1190.00,,-1762.00,3382.00
2024-12,4712.00,2126.00,,-1668.00,5170.00
2025-01,9898.00,1464.00,,-856.00,10506.00
2025-02,9402.00,1260.00,-38.00,-602.00,10022.00
2025-03,14812.00,2036.00,,-1226.00,15622.00
2025-04,17070.00,2846.00,,-5228.00,14688.00
2025-05,4406.00,3428.00,-38.00,-406.00,7390.00
... (24 rows total)
```

## -- Q5. LOGO & REVENUE CHURN by month

Rows: 24 — extract: `tableau/extracts/q05_logo_revenue_churn_by_month.csv`

```csv
month,mrr,prev_mrr,gross_mrr_churn,net_revenue_retention_pct
2024-07,5662.00,,0,
2024-08,13250.00,5662.00,150.00,234.0
2024-09,34956.00,13250.00,68.00,263.8
2024-10,51906.00,34956.00,226.00,148.5
2024-11,55288.00,51906.00,1762.00,106.5
2024-12,60458.00,55288.00,1668.00,109.4
2025-01,70964.00,60458.00,856.00,117.4
2025-02,80986.00,70964.00,602.00,114.1
2025-03,96608.00,80986.00,1226.00,119.3
2025-04,111296.00,96608.00,5228.00,115.2
2025-05,118686.00,111296.00,406.00,106.6
... (24 rows total)
```

## -- Q6. CHURN DRIVERS: churn rate by signup plan, company size, activation

Rows: 31 — extract: `tableau/extracts/q06_churn_drivers_churn_rate_by_signup_plan_.csv`

```csv
plan_at_signup,company_size,activation,accounts,churned,churn_rate_pct
Business,1-10,Not activated,10,7,70.0
Free,1-10,Not activated,42,28,66.7
Business,11-50,Not activated,3,2,66.7
Free,11-50,Activated,165,101,61.2
Enterprise,1-10,Not activated,5,3,60.0
Free,1-10,Activated,184,110,59.8
Free,201-1000,Activated,30,17,56.7
Pro,1-10,Not activated,18,10,55.6
Business,1-10,Activated,71,35,49.3
Pro,1-10,Activated,144,69,47.9
Free,1000+,Activated,13,6,46.2
... (31 rows total)
```

## -- Q7. FEATURE ADOPTION vs RETENTION

Rows: 6 — extract: `tableau/extracts/q07_feature_adoption_vs_retention.csv`

```csv
features_used,accounts,churn_rate_pct
1,91,64.8
2,252,49.2
3,349,45.6
4,348,35.6
5,220,28.2
6,143,24.5
```

## -- Q8. TOP FEATURES by usage, ranked, with share of total (window RANK + %)

Rows: 6 — extract: `tableau/extracts/q08_top_features_by_usage_ranked_with_share_.csv`

```csv
feature,total_events,usage_rank,pct_of_total
Reports,112516,1,17.3
Automations,111783,2,17.2
Dashboards,109044,3,16.7
Integrations,108293,4,16.6
Projects,107695,5,16.5
Tasks,102137,6,15.7
```

## -- Q9. SUPPORT EXPERIENCE -> CHURN link

Rows: 3 — extract: `tableau/extracts/q09_support_experience_churn_link.csv`

```csv
csat_band,accounts,avg_tickets,churn_rate_pct
High CSAT (4+),376,2.9,43.4
Low CSAT (<3),236,3.1,41.9
Mid CSAT (3-4),544,5.7,32.5
```

## -- Q10. ACCOUNT HEALTH SCORE & RANKING (window ROW_NUMBER / NTILE)

Rows: 100 — extract: `tableau/extracts/q10_account_health_score_ranking_window_row_.csv`

```csv
account_id,account_name,plan_at_signup,mrr,active_users,total_events,avg_csat,health_quartile
10258,Gutierrez-Lopez,Enterprise,646.00,1,43,3.8,1
10817,Cole Group,Enterprise,532.00,2,26,3.5,1
11014,"Stark, Schroeder and Mathis",Enterprise,532.00,2,46,3.0,1
10608,Huang-Foster,Enterprise,494.00,1,24,4.3,1
10240,Jones and Sons,Business,462.00,2,63,3.4,1
10274,Monroe-Carpenter,Enterprise,380.00,1,61,3.5,1
10309,Smith-Grimes,Enterprise,380.00,1,49,3.7,1
10951,Blake Group,Enterprise,380.00,1,44,4.0,1
10603,Lee-Wright,Enterprise,342.00,1,39,4.0,1
11441,Fox Group,Enterprise,304.00,2,65,1.0,1
11292,"Parks, Johnson and Love",Enterprise,266.00,1,25,3.0,1
... (100 rows total)
```

## -- Q11. CHANNEL QUALITY: which acquisition channels bring accounts that stick?

Rows: 8 — extract: `tableau/extracts/q11_channel_quality_which_acquisition_channe.csv`

```csv
acquisition_channel,accounts,activation_pct,churn_pct,active_mrr
Organic Search,396,94.9,39.6,105938
Paid Search,266,93.6,41.4,69834
Referral,187,93.6,47.1,65150
Content/Blog,213,96.2,41.8,64434
Outbound Sales,143,95.1,39.9,46518
Social,151,90.1,47.0,39862
Partner,90,90.0,35.6,33926
Events,54,92.6,40.7,19716
```

## -- Q12. EXPANSION LEADERBOARD: accounts with biggest MRR growth since signup

Rows: 25 — extract: `tableau/extracts/q12_expansion_leaderboard_accounts_with_bigg.csv`

```csv
account_name,plan_at_signup,first_mrr,last_mrr,mrr_growth,growth_pct
Johnson-Doyle,Business,2046.00,8398.00,6352.00,310
"Gould, Marshall and Scott",Enterprise,4864.00,10526.00,5662.00,116
Figueroa PLC,Enterprise,3838.00,7714.00,3876.00,101
"Jimenez, Glass and Stone",Enterprise,5092.00,8094.00,3002.00,59
Walsh LLC,Enterprise,2280.00,5168.00,2888.00,127
Hickman Ltd,Pro,756.00,3496.00,2740.00,362
Harvey-Allen,Business,968.00,3534.00,2566.00,265
Lynn-Jones,Business,2354.00,4066.00,1712.00,73
Brown-Copeland,Pro,972.00,2552.00,1580.00,163
Jackson-Cortez,Enterprise,4218.00,5738.00,1520.00,36
Miller Group,Enterprise,4294.00,5738.00,1444.00,34
... (25 rows total)
```

## HEADLINE KPI VALIDATION (vs mockup dashboard cards) — ALL PASS

| KPI (mockup card) | Mockup value | Validated value | Source | Definition note |
|---|---|---|---|---|
| MRR (final month 2026-06) | $374.1K | $374,074 | Q1 | sum of active subscription MRR |
| Active Accounts (2026-06) | 875 | 875 | Q1 | accounts with active subscription in month |
| User Activation | 69.5% | 69.5% | Q2 | activated users / signed-up users |
| 12-mo Logo Churn | 41.7% | 41.7% | derived | **overall** logo churn = churned accounts / all 1,500 accounts (NOT a strict 12-month cohort measure — matches the kit's planted 'churn definition mismatch' bug; use `COUNT(DISTINCT churned)/COUNT(*)` in the dashboard card and label it 'Logo Churn (lifetime)') |
| NRR | ~106% | 105.7–106.9% (recent months) | Q5 | month-over-month net revenue retention |
| Feature breadth churn curve | 65% -> 24% | 64.8% -> 24.5% | Q7 | churn by # distinct features used |

Alternate churn definitions measured (for the dashboard tooltip / interview talking point):
- Churn within 12 months of signup / all accounts: 36.8%
- Cohort-eligible 12-month churn (accounts >=12mo old): 46.4%
- Trailing-12-month churn of the 2025-06-30 active base: 41.2%

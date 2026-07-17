# Metrics Glossary (the agreed definitions)

> Rule: if a number appears on a dashboard, its definition lives here first.

| Metric | Definition | Formula / source |
|---|---|---|
| **MRR** | Monthly recurring revenue | `SUM(seats × price_per_seat)` from monthly_account_metrics |
| **NRR** | Net revenue retention | `MRR_this_month / MRR_prior_month` (same cohort base) |
| **ARPA** | Avg revenue per active account | `MRR / active_accounts` |
| **Active account** | Account with ≥1 active user in month | `is_active = 1` |
| **Activation (user)** | Reached "aha" within 14 days | create project + invite; `is_activated = 1` |
| **Activation rate** | % of users activated | `SUM(is_activated) / COUNT(users)` |
| **Cohort retention** | % of signup cohort active N months later | see SQL Q3 |
| **Logo churn** | % of accounts lost | churned accounts / total accounts |
| **Revenue churn** | MRR lost from downgrades + cancels | see SQL Q4/Q5 |
| **Expansion MRR** | MRR added from seat/plan upgrades | movement = expansion |
| **CSAT** | Support satisfaction | avg `csat_score` (1–5) |

## Edge cases & decisions
- A downgrade that keeps the account = **revenue churn, not logo churn**.
- Churn is counted the month MRR goes to 0 (a zero-MRR snapshot is recorded).
- NRR above 100% is healthy for B2B SaaS (expansion outweighs contraction+churn).

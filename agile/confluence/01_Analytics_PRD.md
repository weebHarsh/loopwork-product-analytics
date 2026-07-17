# Analytics Requirements (PRD) — Growth & Retention

**Author:** A. Analyst  **Reviewers:** Head of Product, Finance, CS Lead
**Status:** Approved  **Last updated:** this sprint

## 1. Problem
Loopwork reports vanity metrics (signups, pageviews) from ad-hoc spreadsheets.
Teams disagree on "the number," there is no shared view of retention, and no way
to see which accounts are at risk. We need decision-grade analytics.

## 2. Goals & non-goals
**Goals**
- One agreed source of truth for growth & retention KPIs.
- Find the biggest, actionable levers to reduce churn and grow NRR.
- Give CS and Product a self-serve weekly dashboard.

**Non-goals (this quarter)**
- Real-time streaming analytics.
- ML churn prediction (start with driver analysis; model later).

## 3. Stakeholders & their questions
| Stakeholder | Question |
|---|---|
| Head of Product | Which features drive retention? Where do users drop in onboarding? |
| CS / Account Mgmt | Which accounts are at risk? Who's ready to expand? |
| Growth / Marketing | Which channels bring accounts that stick? |
| Finance / Leadership | What are MRR, NRR, and gross churn trending toward? |

## 4. Success metrics for this initiative
- Reporting time cut from hours to minutes (self-serve adoption by ≥2 teams).
- A single approved definition for MRR, NRR, activation, churn.
- At least one shipped recommendation that measurably improves retention.

## 5. Scope
Star schema on `account_id`; 24 months history; Tableau + Power BI dashboards;
SQL analysis layer. See [Dashboard Spec](03_Dashboard_Spec.md).

## 6. Risks & assumptions
- Data quality on `activation_date` must be validated (assumption: reliable).
- Definitions must be locked before dashboards are built to avoid rework.

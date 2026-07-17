# Runbook — Analytics Reporting

## Data flow
CSV/source → warehouse (`01_schema.sql`) → SQL models (`02_analysis_queries.sql`)
→ Tableau extract / Power BI model → dashboards.

## Refresh
- **Tableau Public:** re-upload extract weekly (Mon AM) or on data change.
- **Power BI:** scheduled refresh in Service, or manual Desktop refresh + re-export PDF.
- Validate KPI header against SQL Q1/Q6 after each refresh.

## Common issues
| Symptom | Likely cause | Fix |
|---|---|---|
| Dashboard number ≠ SQL | Filter/context difference | Check applied filters; compare to query grain |
| Churn missing a month | Zero-MRR snapshot absent | Confirm churn snapshot row exists |
| Cohort triangle looks off | Tenure math on text month | Ensure month cast to date |

## Ownership
Primary: A. Analyst. Backup: Data Eng. Escalation: Head of Product.
Report issues in Jira `LOOP` with label `data-quality`.

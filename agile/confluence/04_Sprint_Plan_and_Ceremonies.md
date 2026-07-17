# Sprint Plan & Ceremonies

**Framework:** Scrum · **Sprint length:** 2 weeks · **Team:** PM, 2 eng, 1 analyst, designer

## Roadmap (epics → sprints)
| Sprint | Theme | Key stories |
|---|---|---|
| 1 | Data foundation | Star schema, ingest & validate, data dictionary |
| 2 | Definitions + KPIs | Metric definitions, activation event, KPI scorecards |
| 3 | Dashboard build | MRR trend, cohort heatmap, activation by cohort |
| 4 | Retention insight | Two-page dashboard, churn drivers, activation→retention lift |
| 5 | Early-warning | Health score & watchlist, CSAT→churn, enablement docs |
| 6 | Enablement | Training session, automated digest |

## Ceremonies & the analyst's role
| Ceremony | Cadence | Analyst's role |
|---|---|---|
| Sprint planning | Start of sprint | Size analysis stories; flag data dependencies |
| Daily standup | Daily 15 min | Progress, blockers (e.g., waiting on data) |
| Backlog refinement | Mid-sprint | Add acceptance criteria; define "done" for metrics |
| Sprint review/demo | End of sprint | Demo the dashboard/insight to stakeholders |
| Retrospective | End of sprint | Bring data on velocity; propose process fixes |

## Estimation
Story points (Fibonacci: 1,2,3,5,8). Analysis with unclear scope → a **Spike**
first, then a sized story.

## Definition of Ready / Done
- **Ready:** clear question, data available, acceptance criteria written.
- **Done:** matches validated SQL, documented in Confluence, peer-reviewed, demoed.

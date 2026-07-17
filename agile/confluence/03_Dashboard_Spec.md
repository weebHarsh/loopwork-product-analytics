# Dashboard Specification

Two connected views, shared filters: **Plan · Segment · Region · Month**.

## Page 1 — Executive Overview ("how are we doing?")
| Tile | Chart | Answers |
|---|---|---|
| KPI header | 4 scorecards | MRR, Active Accounts, Activation, Churn |
| MRR trend | Line + bar combo | Is revenue & usage growing? |
| Feature usage mix | Bar | Where is engagement concentrated? |

## Page 2 — Retention & Churn Deep-Dive ("why, and what do we do?")
| Tile | Chart | Answers |
|---|---|---|
| Cohort retention | Heatmap/triangle | How well do cohorts retain? |
| Churn by plan | Horizontal bar | Which plans leak? |
| Feature breadth vs churn | Line | Does adopting more features reduce churn? |

## Design rules
- Lead with the KPI and the action; progressive disclosure overview → deep-dive.
- Every tile maps to a validated SQL query (traceability).
- Colour: green = healthy, amber = watch, red = risk. Consistent across pages.
- Accessibility: legible on projector; no red/green-only encoding without labels.

## Definition of Done (per view)
Matches validated SQL within 0.5% · filters work · tooltip explains the metric ·
peer-reviewed · screenshot posted to this page.

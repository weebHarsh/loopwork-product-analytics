import csv, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "jira_backlog_import.csv")
# Jira-importable CSV. Epics first (Epic Name set), then issues link via Epic Link.
cols=["Issue Type","Summary","Epic Name","Epic Link","Priority","Story Points","Sprint",
      "Status","Labels","Components","Assignee","Reporter","Description","Acceptance Criteria"]
rows=[]
def add(t,summary,epicname="",epiclink="",prio="Medium",pts="",sprint="",status="To Do",
        labels="",comp="",assignee="A. Analyst",reporter="P. Manager",desc="",ac=""):
    rows.append({"Issue Type":t,"Summary":summary,"Epic Name":epicname,"Epic Link":epiclink,
    "Priority":prio,"Story Points":pts,"Sprint":sprint,"Status":status,"Labels":labels,
    "Components":comp,"Assignee":assignee,"Reporter":reporter,"Description":desc,"Acceptance Criteria":ac})

# ---------- EPICS ----------
epics=[
 ("Analytics Data Foundation","Stand up a single source of truth: data model, definitions, and pipeline for product metrics."),
 ("Growth & Retention Dashboard","Ship the executive + deep-dive dashboards in Tableau and Power BI."),
 ("Activation Funnel Analysis","Define and measure activation; find drop-off and levers."),
 ("Churn Early-Warning System","Model churn drivers and surface an at-risk account watchlist for CS."),
 ("Self-Serve Reporting Enablement","Enable stakeholders to self-serve; document and train."),
]
for name,desc in epics:
    add("Epic",name,epicname=name,prio="High",status="In Progress" if name in("Analytics Data Foundation","Growth & Retention Dashboard") else "To Do",
        labels="product-analytics",comp="Analytics",desc=desc)

# ---------- E1 Data Foundation ----------
E1="Analytics Data Foundation"
add("Story","Define star schema for product analytics",epiclink=E1,prio="High",pts=5,sprint="Sprint 1",status="Done",labels="data-modeling",comp="Analytics",
    desc="As an analyst I need a documented star schema so all metrics share one grain and join key.",
    ac="Schema DDL merged; ERD in Confluence; account_id join key confirmed across 6 tables.")
add("Story","Ingest & validate source CSVs into warehouse",epiclink=E1,prio="High",pts=3,sprint="Sprint 1",status="Done",labels="pipeline",comp="Data Eng",
    desc="Load accounts, users, subscriptions, monthly metrics, feature usage, tickets.",
    ac="Row counts reconcile to source; null/dup checks pass; load script version-controlled.")
add("Task","Write data dictionary in Confluence",epiclink=E1,prio="Medium",pts=2,sprint="Sprint 1",status="Done",labels="documentation",comp="Analytics",
    desc="Column-level definitions for all tables.",ac="Every column documented with type & notes; linked from space home.")
add("Story","Establish metric definitions (MRR, NRR, activation, churn)",epiclink=E1,prio="High",pts=3,sprint="Sprint 2",status="In Progress",labels="metrics",comp="Analytics",
    desc="Single agreed definition for each core KPI to prevent conflicting numbers.",
    ac="Metrics glossary approved by Product & Finance; formulas documented; edge cases noted.")
add("Spike","Evaluate warehouse options (Snowflake vs BigQuery)",epiclink=E1,prio="Low",pts=2,sprint="Sprint 2",status="To Do",labels="research",comp="Data Eng",
    desc="Time-boxed comparison for future scale.",ac="1-page recommendation with cost & fit trade-offs posted to Confluence.")

# ---------- E2 Dashboard ----------
E2="Growth & Retention Dashboard"
add("Story","Build KPI header scorecards",epiclink=E2,prio="High",pts=3,sprint="Sprint 2",status="In Progress",labels="tableau,powerbi",comp="Dashboards",
    desc="MRR, Active Accounts, Activation Rate, Logo Churn at a glance.",
    ac="4 scorecards match validated SQL within 0.5%; render in both Tableau and Power BI.")
add("Story","Build MRR trend & active-accounts combo chart",epiclink=E2,prio="High",pts=3,sprint="Sprint 3",status="To Do",labels="tableau",comp="Dashboards",
    desc="Time series of MRR with active-accounts overlay.",ac="12+ months shown; MoM growth tooltip; matches SQL Q1.")
add("Story","Build cohort retention heatmap",epiclink=E2,prio="High",pts=5,sprint="Sprint 3",status="To Do",labels="tableau,retention",comp="Dashboards",
    desc="Signup-month cohorts × tenure retention triangle.",ac="Matches SQL Q3; colour scale legible; filter by plan/segment.")
add("Story","Assemble two-page dashboard with global filters",epiclink=E2,prio="Medium",pts=3,sprint="Sprint 4",status="To Do",labels="tableau,powerbi",comp="Dashboards",
    desc="Executive + deep-dive pages sharing Plan/Segment/Region/Month filters.",
    ac="Filters apply across sheets; published to Tableau Public; Power BI exported to PDF.")
add("Bug","Churn % mismatch between dashboard tile and SQL",epiclink=E2,prio="High",pts=2,sprint="Sprint 3",status="To Do",labels="bug,data-quality",comp="Dashboards",
    desc="Dashboard churn tile shows 39% vs 41.7% in query.",ac="Root cause found (filter context); tile matches SQL; regression note added.")

# ---------- E3 Activation ----------
E3="Activation Funnel Analysis"
add("Story","Define activation event and window",epiclink=E3,prio="High",pts=3,sprint="Sprint 2",status="Done",labels="activation,metrics",comp="Analytics",
    desc="Agree the 'aha' action and time window with Product.",ac="Activation = create project + invite within 14 days; documented & validated against retention.")
add("Story","Measure activation rate by cohort & channel",epiclink=E3,prio="Medium",pts=3,sprint="Sprint 3",status="To Do",labels="activation",comp="Analytics",
    desc="Break activation down to find weak segments.",ac="Rate by signup cohort and acquisition channel; matches SQL Q2/Q11.")
add("Story","Quantify activation → retention lift",epiclink=E3,prio="Medium",pts=3,sprint="Sprint 4",status="To Do",labels="retention",comp="Analytics",
    desc="Show retention delta for activated vs non-activated.",ac="Retention curve split by activation; effect size stated; posted to Confluence.")

# ---------- E4 Churn EWS ----------
E4="Churn Early-Warning System"
add("Story","Analyze churn drivers (plan × size × activation)",epiclink=E4,prio="High",pts=5,sprint="Sprint 4",status="To Do",labels="churn",comp="Analytics",
    desc="Identify the biggest, actionable churn levers.",ac="Driver table matches SQL Q6; top-3 levers ranked with expected impact.")
add("Story","Build account health score & watchlist",epiclink=E4,prio="Medium",pts=5,sprint="Sprint 5",status="To Do",labels="churn,health-score",comp="Analytics",
    desc="Composite score (engagement+tenure+support) quartiled for CS.",ac="NTILE health quartiles (SQL Q10); watchlist exported weekly for CS.")
add("Task","Link support CSAT to churn",epiclink=E4,prio="Low",pts=2,sprint="Sprint 5",status="To Do",labels="support",comp="Analytics",
    desc="Test whether low CSAT predicts churn.",ac="Churn by CSAT band (SQL Q9) documented with caveats.")

# ---------- E5 Enablement ----------
E5="Self-Serve Reporting Enablement"
add("Story","Write dashboard user guide & metric glossary in Confluence",epiclink=E5,prio="Medium",pts=3,sprint="Sprint 5",status="To Do",labels="documentation,enablement",comp="Analytics",
    desc="Help stakeholders self-serve.",ac="Guide covers filters, refresh, definitions; positive feedback from 2 stakeholders.")
add("Story","Run enablement session for CS & Product",epiclink=E5,prio="Low",pts=2,sprint="Sprint 6",status="To Do",labels="enablement",comp="Analytics",
    desc="Live walkthrough + Q&A.",ac="Session delivered; recording linked in Confluence; adoption tracked.")
add("Task","Set up weekly automated metrics digest",epiclink=E5,prio="Low",pts=2,sprint="Sprint 6",status="To Do",labels="automation",comp="Analytics",
    desc="Scheduled summary to stakeholders.",ac="Digest runs weekly; includes MRR, NRR, churn, activation deltas.")

with open(OUT,"w",newline="") as f:
    w=csv.DictWriter(f,fieldnames=cols); w.writeheader()
    for r in rows: w.writerow(r)
import collections
c=collections.Counter(r["Issue Type"] for r in rows)
print("wrote",len(rows),"issues:",dict(c))
print("sprints:",sorted(set(r["Sprint"] for r in rows if r["Sprint"])))

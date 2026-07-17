const fs=require('fs');
const D=require('docx');
const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,Table,TableRow,TableCell,
       WidthType,BorderStyle,ShadingType,ImageRun,PageBreak,TableOfContents,ExternalHyperlink,PositionalTab,PositionalTabAlignment,PositionalTabLeader}=D;

const NAVY="1F3A5F", BLUE="2F6FED", GREY="5A6473", LGREY="EEF2F8", GREEN="1E8E5A", RED="C0392B", DARK="1A2234";
const FONT="Calibri";

function H1(t){return new Paragraph({heading:HeadingLevel.HEADING_1,spacing:{before:280,after:120},children:[new TextRun({text:t,font:FONT,bold:true,size:30,color:NAVY})]});}
function H2(t){return new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:200,after:90},children:[new TextRun({text:t,font:FONT,bold:true,size:24,color:BLUE})]});}
function H3(t){return new Paragraph({heading:HeadingLevel.HEADING_3,spacing:{before:150,after:70},children:[new TextRun({text:t,font:FONT,bold:true,size:21,color:DARK})]});}
function P(runs,opts={}){const arr=Array.isArray(runs)?runs:[runs];
  return new Paragraph({spacing:{after:opts.after??120,line:276},alignment:opts.align,children:arr.map(r=>typeof r==='string'?new TextRun({text:r,font:FONT,size:21,color:"222831"}):r)});}
function T(t,o={}){return new TextRun({text:t,font:FONT,size:o.size??21,bold:o.bold,italics:o.italics,color:o.color??"222831"});}
function BULLET(t,lvl=0){const arr=Array.isArray(t)?t:[T(t)];return new Paragraph({bullet:{level:lvl},spacing:{after:60,line:270},children:arr});}
function CODE(lines){return lines.map(l=>new Paragraph({spacing:{after:0,line:250},shading:{type:ShadingType.CLEAR,fill:"F3F4F6"},children:[new TextRun({text:l||" ",font:"Consolas",size:18,color:"1A2234"})]}));}
function RULE(){return new Paragraph({spacing:{after:120},border:{bottom:{style:BorderStyle.SINGLE,size:6,color:"CCD3DE"}},children:[new TextRun("")]});}

function cell(text,{bold,fill,color,w,align}={}){
  return new TableCell({width:{size:w,type:WidthType.DXA},shading:fill?{type:ShadingType.CLEAR,fill}:undefined,
    margins:{top:60,bottom:60,left:100,right:100},
    children:[new Paragraph({alignment:align,children:[new TextRun({text:String(text),font:FONT,size:19,bold,color:color??"222831"})]})]});}
function table(headers,rows,widths){
  const total=widths.reduce((a,b)=>a+b,0);
  const head=new TableRow({tableHeader:true,children:headers.map((h,i)=>cell(h,{bold:true,fill:NAVY,color:"FFFFFF",w:widths[i]}))});
  const body=rows.map((r,ri)=>new TableRow({children:r.map((c,i)=>cell(c,{w:widths[i],fill:ri%2?"F5F8FC":"FFFFFF",bold:i===0&&false}))}));
  return new Table({width:{size:total,type:WidthType.DXA},columnWidths:widths,rows:[head,...body]});
}

const img=fs.readFileSync('mockup/dashboard_mockup.png');

const children=[];
// ---- Cover ----
children.push(new Paragraph({spacing:{before:1400,after:0},alignment:AlignmentType.CENTER,children:[new TextRun({text:"LOOPWORK",font:FONT,bold:true,size:60,color:NAVY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},children:[new TextRun({text:"Product Analytics Portfolio Project",font:FONT,size:34,color:BLUE})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[new TextRun({text:"B2B SaaS · Growth, Retention & Product Engagement",font:FONT,size:24,color:GREY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:400},children:[new TextRun({text:"Project Kit & Build Guide  ·  SQL + Tableau + Power BI",font:FONT,italics:true,size:22,color:GREY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:"png",data:img,transformation:{width:560,height:400}})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:300},children:[new TextRun({text:"Prepared for interview showcase · Mid-level Product Analyst",font:FONT,size:20,color:GREY})]}));
children.push(new Paragraph({children:[new PageBreak()]}));

// ---- TOC ----
children.push(H1("Contents"));
children.push(new TableOfContents("Contents",{hyperlink:true,headingStyleRange:"1-2"}));
children.push(new Paragraph({children:[new PageBreak()]}));

// ---- 1 Executive summary ----
children.push(H1("1. Executive Summary"));
children.push(P([T("This project is a complete, interview-ready product-analytics case study built on a realistic (synthetic) dataset for "),T("Loopwork",{bold:true}),T(", a fictional B2B SaaS team-collaboration product. It mirrors the day-to-day of a product analyst: define the metric framework, model the data, write the SQL, build the dashboards in "),T("both Tableau and Power BI",{bold:true}),T(", and translate the numbers into product decisions.")]));
children.push(P([T("Why this domain: ",{bold:true}),T("B2B SaaS gives you the widest surface area to demonstrate depth — activation funnels, cohort retention, churn drivers, MRR expansion/contraction, feature adoption, and support impact — which is exactly what product-analyst interviews probe.")]));
children.push(H3("Headline findings (from the data)"));
children.push(BULLET([T("MRR grew from ~$5.7K to ~$374K over 24 months; Net Revenue Retention sits at ~106%.",{})]));
children.push(BULLET("12-month logo churn is 41.7% overall, but ranges from 56% (Free) to 27% (Enterprise) — the clearest expansion lever."));
children.push(BULLET("Feature breadth is the strongest retention signal: accounts using 1 feature churn ~65%, vs ~24% for those using all 6 (the \"power-feature\" curve)."));
children.push(BULLET("User activation (reaching \"aha\" within 14 days) is 69.5% and strongly predicts downstream retention."));
children.push(BULLET("Cohort retention decays from ~93% (month 0) to ~52% (month 12) — a textbook curve to explain and act on."));

// ---- 2 Business context ----
children.push(H1("2. Business Context & Problem Statement"));
children.push(P("Loopwork is a mid-market SaaS with Free, Pro, Business, and Enterprise plans, priced per seat. Leadership wants to move from vanity reporting (signups, page views) to a decision-grade view of the funnel: are new accounts activating, are they retaining, where is revenue leaking, and which product behaviours predict expansion?"));
children.push(P([T("The analyst's mandate: ",{bold:true}),T("(a) stand up one source of truth for growth & retention metrics, (b) find the levers that reduce churn and grow NRR, and (c) give CS and Product a weekly, self-serve dashboard instead of ad-hoc spreadsheet pulls.")]));
children.push(H3("Stakeholders & the questions they ask"));
children.push(table(["Stakeholder","The question they bring"],
  [["Head of Product","Which features drive retention? Where do users drop in onboarding?"],
   ["CS / Account Mgmt","Which accounts are at risk this month? Who's ready to expand?"],
   ["Growth / Marketing","Which acquisition channels bring accounts that actually stick?"],
   ["Finance / Leadership","What is MRR, NRR, and gross churn trending toward?"]],[3100,6100]));

// ---- 3 Metrics framework ----
children.push(H1("3. Metrics Framework"));
children.push(P([T("North-Star Metric: ",{bold:true}),T("Weekly Active Accounts that complete a core workflow. It captures breadth (accounts) and depth (real usage), and it leads revenue.")]));
children.push(H3("KPI tree (AARRR mapped)"));
children.push(table(["Stage","Primary KPI","Definition"],
 [["Acquisition","New accounts / channel","Accounts created per month by acquisition_channel"],
  ["Activation","Activation rate","% of users reaching \"aha\" (create project + invite) within 14 days"],
  ["Retention","Cohort retention / churn","% of a signup cohort still active N months later; logo & revenue churn"],
  ["Revenue","MRR, NRR, ARPA","Recurring revenue, net revenue retention, average revenue per account"],
  ["Referral/Expansion","Expansion MRR, seat growth","Upsell & seat additions net of contraction"]],[1900,2400,4900]));
children.push(P([T("Guardrail metrics: ",{bold:true}),T("CSAT, ticket volume, and time-to-resolution — used to make sure growth isn't bought at the expense of experience.")]));

// ---- 4 Data model ----
children.push(H1("4. Data Model"));
children.push(P("A star schema keyed on account_id. Two dimensions (accounts, users) and four facts (monthly_account_metrics, feature_usage_monthly, subscriptions, support_tickets). 1,500 accounts, ~11,800 users, 24 months of history (Jul 2024 – Jun 2026)."));
children.push(table(["Table","Grain","Key columns"],
 [["accounts","1 / company","industry, country, company_size, acquisition_channel, plan_at_signup"],
  ["users","1 / user","role, is_activated, activation_date"],
  ["subscriptions","1 / plan-period","plan, seats, mrr, movement, status (SCD)"],
  ["monthly_account_metrics","1 / account-month","mrr, active_users, total_events, is_active"],
  ["feature_usage_monthly","1 / acct-month-feature","feature, active_users, events"],
  ["support_tickets","1 / ticket","category, priority, resolution_hours, csat_score"]],[2600,2100,4500]));
children.push(P([T("Full column-level definitions are in ",{}),T("data/DATA_DICTIONARY.md",{bold:true}),T(". All values are synthetic, generated deterministically with documented, defensible signal.")]));

// ---- 5 Key findings ----
children.push(H1("5. Key Findings & the Story They Tell"));
children.push(H3("5.1 Retention is a plan & activation story"));
children.push(P("Free accounts churn at 56% vs 27% for Enterprise, and non-activated accounts churn far faster than activated ones. Takeaway: the biggest retention win is improving activation on Free/Pro, not chasing new logos."));
children.push(H3("5.2 Feature breadth predicts stickiness"));
children.push(P("Churn falls monotonically as accounts adopt more features (65% → 49% → 46% → 36% → 28% → 24%). This is the classic \"aha → habit\" mechanism: onboarding should drive breadth, not just a single first action."));
children.push(H3("5.3 Support experience leaks revenue"));
children.push(P("Accounts with low average CSAT and urgent-heavy tickets churn more. Guardrail: watch resolution time on High/Urgent tickets for high-MRR accounts."));
children.push(H3("5.4 Revenue is healthy but concentration risk exists"));
children.push(P("NRR ~106% means the installed base grows even before new logos, driven by seat expansion on Business/Enterprise. The watch-item is SMB Free churn dragging on logo counts."));

// ---- 6 Dashboard design ----
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("6. Dashboard Design"));
children.push(P("Two connected views. Page 1 (Executive Overview) answers \"how are we doing?\"; Page 2 (Retention & Churn Deep-Dive) answers \"why, and what do we do?\". Both share Plan / Segment / Region / Month filters."));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:120,after:60},children:[new ImageRun({type:"png",data:img,transformation:{width:600,height:429}})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:160},children:[new TextRun({text:"Figure 1 — Target dashboard layout (mockup built from the actual data).",font:FONT,italics:true,size:18,color:GREY})]}));
children.push(table(["Tile","Chart type","Question it answers"],
 [["KPI header","4 scorecards","MRR, Active Accounts, Activation, Churn at a glance"],
  ["MRR trend","Line + bar combo","Is revenue & usage growing?"],
  ["Cohort retention","Heatmap / triangle","How well do cohorts retain over time?"],
  ["Churn by plan","Horizontal bar","Which plans leak? (expansion lever)"],
  ["Feature breadth vs churn","Line","Does adopting more features reduce churn?"],
  ["Feature usage mix","Bar","Where is engagement concentrated?"]],[2400,2300,4500]));

// ---- 7 SQL layer ----
children.push(H1("7. SQL Layer"));
children.push(P([T("Two files in "),T("/sql",{bold:true}),T(": "),T("01_schema.sql",{bold:true}),T(" (DDL + load) and "),T("02_analysis_queries.sql",{bold:true}),T(" (12 analytical queries). They deliberately exercise the skills 2026 job posts demand: CTEs, joins, aggregation, and window functions (LAG/LEAD, ROW_NUMBER, RANK, NTILE, FIRST/LAST_VALUE).")]));
children.push(table(["Query","Technique","Output"],
 [["Q1 North-star trend","GROUP BY + FILTER","Active accounts, users, MRR, ARPA by month"],
  ["Q2 Activation funnel","Conditional agg","Signup → activated → within 7 days"],
  ["Q3 Cohort retention","CTE + date math","Retention triangle by cohort & tenure"],
  ["Q4 MRR waterfall","LAG() classification","New/expansion/contraction/churn MRR"],
  ["Q5 NRR & gross churn","Window + LEFT JOIN","Net revenue retention by month"],
  ["Q6 Churn drivers","Multi-dim GROUP BY","Churn by plan × size × activation"],
  ["Q7 Breadth vs churn","COUNT DISTINCT","Churn by # features adopted"],
  ["Q8 Feature ranking","RANK() + % of total","Top features by usage share"],
  ["Q9 Support → churn","Banding + join","Churn by CSAT band"],
  ["Q10 Health score","NTILE(4)","Account health quartiles / watchlist"],
  ["Q11 Channel quality","Multi-join","Activation, churn, MRR by channel"],
  ["Q12 Expansion board","FIRST/LAST_VALUE","Biggest MRR-growth accounts"]],[2600,2500,4100]));
children.push(H3("Example — cohort retention (the query interviewers love)"));
children.push(...CODE([
 "WITH cohort AS (",
 "  SELECT account_id, TO_CHAR(signup_date,'YYYY-MM') AS cohort_month FROM accounts),",
 "activity AS (",
 "  SELECT m.account_id, c.cohort_month,",
 "    (yr*12+mo of metric) - (yr*12+mo of cohort) AS tenure_month",
 "  FROM monthly_account_metrics m JOIN cohort c USING(account_id)",
 "  WHERE m.is_active = 1)",
 "SELECT cohort_month, tenure_month,",
 "  COUNT(DISTINCT account_id) AS retained,",
 "  ROUND(100.0*COUNT(DISTINCT account_id)/cohort_size,1) AS retention_pct",
 "FROM activity JOIN sizes USING(cohort_month)",
 "GROUP BY cohort_month, tenure_month ORDER BY 1,2;"]));
children.push(P([T("Tip: ",{bold:true}),T("be ready to explain why the query uses COUNT(DISTINCT account_id) and how you'd extend it to weekly cohorts or revenue-weighted retention.")],{after:60}));

// ---- 8 Tableau build ----
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("8. Build Guide — Tableau"));
children.push(P("Free option: Tableau Public. Connect the CSVs, relate them on account_id, then build the views below."));
children.push(H3("Step 1 — Connect & model"));
children.push(BULLET("Connect to text files; add all six CSVs to the data source."));
children.push(BULLET("Create relationships (not joins) on account_id: accounts ↔ users, accounts ↔ monthly_account_metrics, accounts ↔ feature_usage_monthly, accounts ↔ support_tickets, accounts ↔ subscriptions."));
children.push(BULLET("Convert month (text 'YYYY-MM') to a date: create calc [Metric Month] = DATE(LEFT([month],4)+\"-\"+RIGHT([month],2)+\"-01\")."));
children.push(H3("Step 2 — Core calculated fields"));
children.push(...CODE([
 "// Activation Rate",
 "SUM([Is Activated]) / COUNT([User Id])",
 "",
 "// Cohort Month (from account signup)",
 "DATETRUNC('month', [Signup Date])",
 "",
 "// Tenure (months since signup)",
 "DATEDIFF('month', [Cohort Month], [Metric Month])",
 "",
 "// Retention % (table calc across tenure)",
 "COUNTD([Account Id]) / LOOKUP(COUNTD([Account Id]), FIRST())",
 "",
 "// Churned account flag (from subscriptions)",
 "{FIXED [Account Id]: MAX(IF [Status]='churned' THEN 1 ELSE 0 END)}",
 "",
 "// MRR MoM growth",
 "(SUM([Mrr]) - LOOKUP(SUM([Mrr]),-1)) / LOOKUP(SUM([Mrr]),-1)"]));
children.push(H3("Step 3 — Build the views"));
children.push(BULLET("KPI scorecards: SUM([Mrr]) latest month, COUNTD active accounts, Activation Rate, churn %."));
children.push(BULLET("MRR trend: [Metric Month] on Columns, SUM([Mrr]) on Rows; dual-axis a bar of active accounts."));
children.push(BULLET("Cohort heatmap: [Cohort Month] on Rows, [Tenure] on Columns, colour = Retention %; format as a triangle."));
children.push(BULLET("Churn by plan: [Plan at Signup] on Rows, churn % on Columns, sorted descending."));
children.push(BULLET("Feature breadth vs churn: bin accounts by COUNTD([Feature]); plot churn % — a line."));
children.push(BULLET("Assemble two dashboards; add Plan/Segment/Region/Month filters as \"Apply to all using this data source\"."));

// ---- 9 Power BI build ----
children.push(H1("9. Build Guide — Power BI"));
children.push(P("Power BI Desktop (free). Get Data → Text/CSV for all six files. Model on account_id, then add a Date table and the DAX below."));
children.push(H3("Step 1 — Model & Date table"));
children.push(BULLET("Relationships: accounts[account_id] 1-to-many to users, monthly_account_metrics, feature_usage_monthly, support_tickets, subscriptions."));
children.push(BULLET("In Power Query, add a MonthStart column to monthly_account_metrics: = Date.FromText([month] & \"-01\")."));
children.push(BULLET("Create a Date table: Calendar = CALENDARAUTO(); mark as date table; relate MonthStart → Date."));
children.push(H3("Step 2 — Core DAX measures"));
children.push(...CODE([
 "Total MRR = SUM(monthly_account_metrics[mrr])",
 "",
 "Active Accounts =",
 "CALCULATE(DISTINCTCOUNT(monthly_account_metrics[account_id]),",
 "          monthly_account_metrics[is_active] = 1)",
 "",
 "Activation Rate =",
 "DIVIDE(SUM(users[is_activated]), COUNTROWS(users))",
 "",
 "MRR Prior Month = CALCULATE([Total MRR], DATEADD('Calendar'[Date], -1, MONTH))",
 "",
 "NRR % = DIVIDE([Total MRR], [MRR Prior Month])",
 "",
 "Churned Accounts =",
 "CALCULATE(DISTINCTCOUNT(subscriptions[account_id]),",
 "          subscriptions[status] = \"churned\")",
 "",
 "Logo Churn Rate =",
 "DIVIDE([Churned Accounts], DISTINCTCOUNT(accounts[account_id]))",
 "",
 "Features Adopted =",
 "DISTINCTCOUNT(feature_usage_monthly[feature])   // use per account in a table"]));
children.push(H3("Step 3 — Build the report"));
children.push(BULLET("Page 1 Executive: 4 KPI cards ([Total MRR], [Active Accounts], [Activation Rate], [Logo Churn Rate]); line chart [Total MRR] by Date; bar of Active Accounts."));
children.push(BULLET("Page 2 Retention: matrix visual = Cohort Month (rows) × Tenure (cols), values = retention %; conditional-format as a heatmap."));
children.push(BULLET("Churn by plan (bar), feature-breadth vs churn (line), feature usage mix (bar)."));
children.push(BULLET("Add slicers: Plan, Company Size, Country, Date; sync slicers across pages."));
children.push(P([T("Deliverable to show interviewers: ",{bold:true}),T("publish the Tableau workbook to Tableau Public and export the Power BI as a PDF + a 60-second Loom walkthrough. Link both from your résumé/LinkedIn.")]));

// ---- 10 Interview talk track ----
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("10. How to Present This in an Interview"));
children.push(P([T("Use STAR. Keep the story about the ",{}),T("decision",{bold:true}),T(", not the tool.")]));
children.push(H3("STAR story 1 — Reducing churn"));
children.push(BULLET([T("Situation: ",{bold:true}),T("Loopwork had 41.7% annual logo churn with no shared view of why.")]));
children.push(BULLET([T("Task: ",{bold:true}),T("Find the biggest, actionable retention lever.")]));
children.push(BULLET([T("Action: ",{bold:true}),T("Modeled the data in SQL; ran churn by plan × size × activation and a feature-breadth analysis; built a Tableau/Power BI dashboard for CS.")]));
children.push(BULLET([T("Result: ",{bold:true}),T("Showed activation + feature breadth cut churn from 65% to 24%; recommended an onboarding change to drive second- and third-feature adoption, targeting Free/Pro where churn is 56%/37%.")]));
children.push(H3("STAR story 2 — Building the single source of truth"));
children.push(BULLET([T("Result: ",{bold:true}),T("Replaced weekly spreadsheet pulls with a self-serve dashboard (MRR, NRR ~106%, cohort retention), cutting reporting time and giving Finance/Product one agreed number.")]));

// ---- 11 Q&A ----
children.push(H1("11. Likely Interview Q&A"));
children.push(H3("Metrics & product sense"));
children.push(BULLET("\"What's the difference between logo churn and revenue churn?\" — count of accounts lost vs MRR lost; an account can downgrade (revenue churn) without leaving (no logo churn)."));
children.push(BULLET("\"NRR is 106% — is that good?\" — yes; the base grows from expansion even before new logos. Above 100% is healthy for B2B SaaS."));
children.push(BULLET("\"How would you define activation for this product?\" — the earliest action correlated with retention; here, create project + invite within 14 days. Validate with a retention-by-activation cut."));
children.push(BULLET("\"You see churn spike in one cohort — how do you investigate?\" — segment by plan/size/channel, check onboarding & support for that cohort, look at feature adoption, confirm it's not a data/billing artifact."));
children.push(H3("SQL"));
children.push(BULLET("\"Write a query for month-over-month MRR growth.\" — LAG(mrr) OVER (ORDER BY month), then (mrr - prev)/prev."));
children.push(BULLET("\"Second-highest MRR per plan?\" — ROW_NUMBER()/DENSE_RANK() partitioned by plan, filter rank = 2."));
children.push(BULLET("\"Retained users in month 3?\" — cohort CTE + tenure via date diff, COUNT(DISTINCT) at tenure = 3."));
children.push(H3("Dashboarding"));
children.push(BULLET("\"Tableau vs Power BI — when would you pick each?\" — Power BI for Microsoft-stack orgs, cheaper licensing, strong data modeling (DAX); Tableau for exploratory viz depth and large-org BI. You know both."));
children.push(BULLET("\"How do you design for a non-technical stakeholder?\" — lead with the KPI and the action; progressive disclosure (overview → deep-dive); consistent filters; annotate the insight."));

// ---- 12 Checklist ----
children.push(H1("12. Portfolio Checklist"));
children.push(BULLET("Build the Tableau workbook → publish to Tableau Public; grab the public link."));
children.push(BULLET("Rebuild in Power BI → export PDF; optionally publish to Power BI Service."));
children.push(BULLET("Write a 1-page case study (problem → approach → insight → recommendation) using Section 1 & 5."));
children.push(BULLET("Record a 60–90s Loom walkthrough narrating one decision."));
children.push(BULLET("Push SQL + this kit to GitHub with a clear README."));
children.push(BULLET("Add both dashboard links to résumé + LinkedIn featured section."));

const doc=new Document({
  styles:{default:{document:{run:{font:FONT,size:21}}}},
  sections:[{
    properties:{page:{size:{width:12240,height:15840},margin:{top:1100,bottom:1100,left:1200,right:1200}}},
    children}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('Loopwork_Project_Kit_and_Build_Guide.docx',b);console.log('WROTE kit docx',b.length,'bytes');});

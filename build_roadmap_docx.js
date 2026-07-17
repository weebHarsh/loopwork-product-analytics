const fs=require('fs');
const D=require('docx');
const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,Table,TableRow,TableCell,
       WidthType,BorderStyle,ShadingType,PageBreak,TableOfContents}=D;
const NAVY="1F3A5F",BLUE="2F6FED",GREY="5A6473",DARK="1A2234",GREEN="1E8E5A";
const FONT="Calibri";
function H1(t){return new Paragraph({heading:HeadingLevel.HEADING_1,spacing:{before:280,after:120},children:[new TextRun({text:t,font:FONT,bold:true,size:30,color:NAVY})]});}
function H2(t){return new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:200,after:90},children:[new TextRun({text:t,font:FONT,bold:true,size:24,color:BLUE})]});}
function H3(t){return new Paragraph({heading:HeadingLevel.HEADING_3,spacing:{before:150,after:70},children:[new TextRun({text:t,font:FONT,bold:true,size:21,color:DARK})]});}
function T(t,o={}){return new TextRun({text:t,font:FONT,size:o.size??21,bold:o.bold,italics:o.italics,color:o.color??"222831"});}
function P(runs,o={}){const arr=Array.isArray(runs)?runs:[runs];return new Paragraph({spacing:{after:o.after??120,line:276},children:arr.map(r=>typeof r==='string'?T(r):r)});}
function BULLET(t,lvl=0){const arr=Array.isArray(t)?t:[T(t)];return new Paragraph({bullet:{level:lvl},spacing:{after:60,line:270},children:arr});}
function cell(text,{bold,fill,color,w,align}={}){return new TableCell({width:{size:w,type:WidthType.DXA},shading:fill?{type:ShadingType.CLEAR,fill}:undefined,margins:{top:60,bottom:60,left:100,right:100},children:[new Paragraph({alignment:align,children:[new TextRun({text:String(text),font:FONT,size:18,bold,color:color??"222831"})]})]});}
function table(headers,rows,widths){const total=widths.reduce((a,b)=>a+b,0);
  const head=new TableRow({tableHeader:true,children:headers.map((h,i)=>cell(h,{bold:true,fill:NAVY,color:"FFFFFF",w:widths[i]}))});
  const body=rows.map((r,ri)=>new TableRow({children:r.map((c,i)=>cell(c,{w:widths[i],fill:ri%2?"F5F8FC":"FFFFFF"}))}));
  return new Table({width:{size:total,type:WidthType.DXA},columnWidths:widths,rows:[head,...body]});}

const children=[];
// Cover
children.push(new Paragraph({spacing:{before:1600,after:0},alignment:AlignmentType.CENTER,children:[new TextRun({text:"Product Analyst",font:FONT,bold:true,size:52,color:NAVY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},children:[new TextRun({text:"SQL · Tableau · Power BI Learning Roadmap",font:FONT,size:32,color:BLUE})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[new TextRun({text:"10-week plan · ~10 hrs/week · Mid-level switcher",font:FONT,size:24,color:GREY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[new TextRun({text:"Built to pair with the Loopwork portfolio project",font:FONT,italics:true,size:20,color:GREY})]}));
children.push(new Paragraph({children:[new PageBreak()]}));

children.push(H1("Contents"));
children.push(new TableOfContents("Contents",{hyperlink:true,headingStyleRange:"1-2"}));
children.push(new Paragraph({children:[new PageBreak()]}));

// How to use
children.push(H1("How to use this roadmap"));
children.push(P([T("This is a 10-week, ~10 hours/week plan (100 hours total) to get interview-ready on the exact stack 2026 product-analyst posts demand: strong SQL first, then one BI tool to depth and the other to competence. It is built to run "),T("alongside the Loopwork portfolio project",{bold:true}),T(" — every week you apply the new skill to that real dataset, so you finish with a shippable portfolio, not just notes.")]));
children.push(P([T("The weekly rhythm: ",{bold:true}),T("~4 hrs learning a concept, ~4 hrs applying it to Loopwork, ~2 hrs practice problems / interview drills. Adjust to your schedule; the sequence matters more than the calendar.")]));
children.push(P([T("Grounding: ",{bold:true}),T("2026 hiring data shows SQL is the hard filter (80%+ of postings, often a live/take-home test), Excel/Sheets and at least one BI tool are near-universal, and cloud-warehouse awareness (Snowflake/BigQuery) is a rising \"nice-to-have.\"")]));

// Phase overview table
children.push(H1("Phase overview"));
children.push(table(["Weeks","Focus","Outcome"],
 [["1–3","SQL foundations → advanced","Pass a SQL screen; write cohort/window queries on Loopwork"],
  ["4–5","Tableau (primary depth)","Publish the Loopwork dashboard to Tableau Public"],
  ["6–7","Power BI + DAX","Rebuild in Power BI; comfortable with the data model & DAX"],
  ["8","Product metrics & analytics","Speak fluently on activation, retention, NRR, A/B basics"],
  ["9","Portfolio polish & storytelling","1-page case study + Loom + GitHub README"],
  ["10","Interview sprint","Mock SQL, metrics & case questions; apply at volume"]],[1300,2600,5300]));

// Week by week
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("Week-by-week plan"));

function week(n,title,topics,apply,drill,checkpoint,resources){
  children.push(H2(`Week ${n} — ${title}`));
  children.push(H3("Learn"));
  topics.forEach(t=>children.push(BULLET(t)));
  children.push(H3("Apply to Loopwork"));
  children.push(BULLET(apply));
  children.push(H3("Practice / drill"));
  children.push(BULLET(drill));
  children.push(P([T("Checkpoint: ",{bold:true,color:GREEN}),T(checkpoint)],{after:60}));
  children.push(P([T("Resources: ",{bold:true}),T(resources,{italics:true,color:GREY})]));
}

week(1,"SQL core: SELECT → JOIN → GROUP BY",
 ["SELECT, WHERE, ORDER BY, LIMIT; data types & NULL handling","INNER/LEFT/RIGHT joins; join keys and fan-out","GROUP BY, HAVING, COUNT/SUM/AVG, DISTINCT"],
 "Load the six CSVs into a local Postgres/DuckDB/SQLite; reproduce Q1 (north-star trend) and Q6 (churn by plan).",
 "20 easy/medium problems on joins & aggregation (StrataScratch / LeetCode DB / DataLemur).",
 "You can answer \"MRR and active accounts by month\" from scratch.",
 "Mode SQL Tutorial (free), SQLBolt, DataLemur free set.");
week(2,"SQL intermediate: subqueries, CTEs, CASE",
 ["Subqueries (scalar, IN, EXISTS) vs CTEs; when to use each","CASE expressions & conditional aggregation (FILTER)","Date/time functions; DATE_TRUNC, date diffs"],
 "Reproduce Q2 (activation funnel) and Q9 (support CSAT → churn) with CTEs and CASE.",
 "15 medium problems emphasising CTEs and conditional aggregation.",
 "You can build a funnel and a segmented churn table without help.",
 "DataLemur medium set, Mode 'Advanced SQL' chapters.");
week(3,"SQL advanced: window functions",
 ["ROW_NUMBER, RANK, DENSE_RANK; PARTITION BY","LAG/LEAD for period-over-period; running totals","NTILE, FIRST_VALUE/LAST_VALUE; frame clauses"],
 "Reproduce the flagship queries: Q3 cohort retention, Q4 MRR waterfall, Q5 NRR, Q10 health-score NTILE.",
 "10 hard window-function problems + explain each out loud (interview-style).",
 "You can write MoM growth and a cohort-retention query cold — the two most-asked analyst SQL questions.",
 "DataLemur window-function set, 'Advanced SQL' by Mode, Ankit Bansal window playlist.");
week(4,"Tableau fundamentals",
 ["Connect data; relationships vs joins; extracts","Dimensions vs measures; discrete vs continuous","Core chart types; filters, sorting, tooltips"],
 "Connect the Loopwork CSVs; build the KPI scorecards and the MRR trend view.",
 "Rebuild 3 chart types from the mockup; make one interactive with a filter.",
 "You have a working Tableau data source and 3 clean views.",
 "Tableau Public free training videos; 'Tableau in Two Minutes' series.");
week(5,"Tableau depth: calcs, LOD, dashboards",
 ["Calculated fields & table calculations","Level-of-Detail (FIXED/INCLUDE/EXCLUDE)","Parameters, actions, and dashboard assembly"],
 "Build the cohort heatmap (table calc) and churn/feature views; assemble the two-page dashboard; publish to Tableau Public.",
 "Add a parameter (e.g., plan selector) and a filter action across sheets.",
 "Live Tableau Public link you can put on your résumé.",
 "Tableau LOD whitepaper; Playfair Data blog; project kit Section 8.");
week(6,"Power BI fundamentals + data modeling",
 ["Power Query (get/transform, M basics)","Star schema & relationships; cardinality","Adding a Date table; report canvas basics"],
 "Load Loopwork; model on account_id; add MonthStart + a Calendar table (kit Section 9).",
 "Recreate the KPI cards and MRR line chart with measures.",
 "A clean Power BI model mirroring the Tableau one.",
 "Microsoft Learn 'Power BI' path (free); Guy in a Cube YouTube.");
week(7,"Power BI depth: DAX",
 ["Measures vs calculated columns; row vs filter context","CALCULATE, DIVIDE, DISTINCTCOUNT","Time intelligence: DATEADD, PREVIOUSMONTH for NRR"],
 "Implement all measures from kit Section 9 (Total MRR, Active Accounts, Activation Rate, NRR, Logo Churn); build page 2 matrix cohort heatmap.",
 "Write 5 DAX measures from a blank report without notes.",
 "Power BI report exported to PDF; optionally published to Power BI Service.",
 "SQLBI (Marco Russo) DAX articles; Microsoft Learn DAX modules.");
week(8,"Product-analyst metrics & experimentation",
 ["AARRR, North-Star, activation, retention curves","MRR/NRR/gross vs net churn; ARPA, LTV basics","A/B testing 101: hypothesis, significance, pitfalls"],
 "Write the 'Key Findings' narrative (kit Section 5) in your own words; be able to defend each metric.",
 "Answer 10 product-sense prompts (e.g., 'define success for feature X').",
 "You can explain every KPI on your dashboard and why it matters.",
 "Reforge/Lenny's Newsletter (metrics posts); 'Trustworthy Online Controlled Experiments' summary.");
week(9,"Portfolio polish & data storytelling",
 ["Structuring a case study: problem → approach → insight → rec","Dashboard design for non-technical stakeholders","Narrating a decision, not a tool"],
 "Produce a 1-page case study; record a 60–90s Loom; write a GitHub README linking SQL + dashboards.",
 "Get one peer/mentor to review the story for clarity.",
 "A shareable portfolio: Tableau link + Power BI PDF + case study + Loom + GitHub.",
 "storytellingwithdata.com; project kit Sections 1, 5, 10.");
week(10,"Interview sprint & applications",
 ["Live SQL practice under time pressure","Metrics/case interview structure","Behavioural: STAR stories from the project"],
 "Rehearse kit Section 10 (STAR) and Section 11 (Q&A) until fluent.",
 "3 timed mock SQL sets + 3 metric/case mocks (with a friend or out loud).",
 "Applying to 5–10 targeted roles/week with the portfolio linked.",
 "DataLemur mock sets; Exponent PM/analyst cases; kit Sections 10–11.");

// Cadence template
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("Weekly cadence template (10 hrs)"));
children.push(table(["Block","Hours","What you do"],
 [["Concept learning","4","Videos/reading on the week's topic"],
  ["Apply to Loopwork","4","Build the query/dashboard for that skill"],
  ["Practice & drills","2","Timed SQL problems or interview questions"]],[3000,1200,5000]));
children.push(P([T("Rule of thumb: ",{bold:true}),T("if you're short on time, protect the 'Apply to Loopwork' block — building beats passive watching, and it's what produces your portfolio.")]));

// Resources
children.push(H1("Core resources (free-first)"));
children.push(H3("SQL"));
children.push(BULLET("Mode SQL Tutorial, SQLBolt, DataLemur, StrataScratch (free tiers) — practice > theory."));
children.push(H3("Tableau"));
children.push(BULLET("Tableau Public + its free training videos; Playfair Data blog; LOD whitepaper."));
children.push(H3("Power BI"));
children.push(BULLET("Microsoft Learn Power BI path; Guy in a Cube (YouTube); SQLBI for DAX."));
children.push(H3("Product metrics & interviews"));
children.push(BULLET("Lenny's Newsletter, Reforge posts, storytellingwithdata.com, Exponent (cases)."));

// Staying relevant
children.push(H1("Staying current — automated for you"));
children.push(P("Four recurring briefings are being scheduled so you keep momentum without hunting for material. Each runs automatically and produces a short, actionable output tied to this roadmap:"));
children.push(BULLET([T("Weekly Skill Drill (Mon): ",{bold:true}),T("one SQL/BI practice problem + one concept to master this week, matched to your current phase.")]));
children.push(BULLET([T("Product-Analytics News (Wed): ",{bold:true}),T("a short digest of trends and new Tableau/Power BI/analytics features.")]));
children.push(BULLET([T("Job-Posting Scan (Fri): ",{bold:true}),T("current product-analyst postings and the specific skills they're asking for right now.")]));
children.push(BULLET([T("Interview Prep Drill (Sun): ",{bold:true}),T("one mock question (SQL, metrics, or case) with a model answer to rehearse.")]));
children.push(P([T("Note: ",{bold:true}),T("scheduled tasks run while the Claude desktop app is open; if it's closed when one is due, it runs the next time you open the app.")]));

const doc=new Document({styles:{default:{document:{run:{font:FONT,size:21}}}},
  sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:1100,bottom:1100,left:1200,right:1200}}},children}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('Product_Analyst_Learning_Roadmap.docx',b);console.log('WROTE roadmap',b.length,'bytes');});

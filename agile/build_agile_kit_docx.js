const fs=require('fs');
const D=require('docx');
const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,Table,TableRow,TableCell,
       WidthType,BorderStyle,ShadingType,PageBreak,TableOfContents}=D;
const NAVY="1F3A5F",BLUE="2F6FED",GREY="5A6473",DARK="1A2234",GREEN="1E8E5A",PURPLE="5B4B9E";
const FONT="Calibri";
function H1(t){return new Paragraph({heading:HeadingLevel.HEADING_1,spacing:{before:280,after:120},children:[new TextRun({text:t,font:FONT,bold:true,size:30,color:NAVY})]});}
function H2(t){return new Paragraph({heading:HeadingLevel.HEADING_2,spacing:{before:200,after:90},children:[new TextRun({text:t,font:FONT,bold:true,size:24,color:BLUE})]});}
function H3(t){return new Paragraph({heading:HeadingLevel.HEADING_3,spacing:{before:150,after:70},children:[new TextRun({text:t,font:FONT,bold:true,size:21,color:DARK})]});}
function T(t,o={}){return new TextRun({text:t,font:FONT,size:o.size??21,bold:o.bold,italics:o.italics,color:o.color??"222831"});}
function P(runs,o={}){const arr=Array.isArray(runs)?runs:[runs];return new Paragraph({spacing:{after:o.after??120,line:276},children:arr.map(r=>typeof r==='string'?T(r):r)});}
function BULLET(t,lvl=0){const arr=Array.isArray(t)?t:[T(t)];return new Paragraph({bullet:{level:lvl},spacing:{after:60,line:270},children:arr});}
function CODE(lines){return lines.map(l=>new Paragraph({spacing:{after:0,line:250},shading:{type:ShadingType.CLEAR,fill:"F3F4F6"},children:[new TextRun({text:l||" ",font:"Consolas",size:18,color:"1A2234"})]}));}
function cell(text,{bold,fill,color,w,align}={}){return new TableCell({width:{size:w,type:WidthType.DXA},shading:fill?{type:ShadingType.CLEAR,fill}:undefined,margins:{top:60,bottom:60,left:100,right:100},children:[new Paragraph({alignment:align,children:[new TextRun({text:String(text),font:FONT,size:18,bold,color:color??"222831"})]})]});}
function table(headers,rows,widths){const total=widths.reduce((a,b)=>a+b,0);
  const head=new TableRow({tableHeader:true,children:headers.map((h,i)=>cell(h,{bold:true,fill:NAVY,color:"FFFFFF",w:widths[i]}))});
  const body=rows.map((r,ri)=>new TableRow({children:r.map((c,i)=>cell(c,{w:widths[i],fill:ri%2?"F5F8FC":"FFFFFF"}))}));
  return new Table({width:{size:total,type:WidthType.DXA},columnWidths:widths,rows:[head,...body]});}

const children=[];
// Cover
children.push(new Paragraph({spacing:{before:1500,after:0},alignment:AlignmentType.CENTER,children:[new TextRun({text:"Agile · Jira · Confluence",font:FONT,bold:true,size:46,color:NAVY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:60},children:[new TextRun({text:"Product Analyst Portfolio Kit",font:FONT,size:32,color:BLUE})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[new TextRun({text:"How an analyst runs the Loopwork analytics initiative inside an Agile team",font:FONT,italics:true,size:22,color:GREY})]}));
children.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{before:300,after:40},children:[new TextRun({text:"Includes: importable Jira backlog · a Confluence space · interview talk track",font:FONT,size:20,color:GREY})]}));
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("Contents"));
children.push(new TableOfContents("Contents",{hyperlink:true,headingStyleRange:"1-2"}));
children.push(new Paragraph({children:[new PageBreak()]}));

// 1 Overview
children.push(H1("1. Why this exists & how it connects"));
children.push(P([T("Product-analyst job posts ask for Agile, Jira, and Confluence because the work happens inside a product team on a sprint cadence — you don't just write SQL, you turn questions into backlog items, document decisions, and demo insight. This kit shows exactly that, using the "),T("same Loopwork product",{bold:true}),T(" as your dashboard project. One coherent story beats three disconnected demos.")]));
children.push(P([T("The narrative: ",{bold:true}),T("you are the embedded analyst on the Loopwork Growth squad. The analytics work (data model → dashboards → churn early-warning) is planned as epics and stories in Jira, documented in a Confluence space, and delivered over six 2-week sprints with the usual Scrum ceremonies.")]));
children.push(H3("What's in this kit"));
children.push(table(["Artifact","File","Use"],
 [["Jira backlog","agile/jira_backlog_import.csv","Import into a free Jira project (24 issues, 5 epics, 6 sprints)"],
  ["Confluence space","agile/confluence/*.md","7 pages: PRD, glossary, spec, sprint plan, retro, runbook"],
  ["This kit","this document","Setup steps, JQL, ceremonies, interview prep"]],[2200,3300,4200]));

// 2 Agile ways of working
children.push(H1("2. Agile Ways of Working"));
children.push(P([T("Framework: ",{bold:true}),T("Scrum with 2-week sprints (Kanban-style flow for BAU reporting). Team: PM, two engineers, one analyst (you), a designer. Some analytics teams run Kanban instead — be ready to contrast them.")]));
children.push(H3("Scrum vs Kanban (know the difference)"));
children.push(table(["","Scrum","Kanban"],
 [["Cadence","Fixed 2-week sprints","Continuous flow"],
  ["Commitment","Sprint backlog committed upfront","Pull work as capacity frees"],
  ["Key metric","Velocity (points/sprint)","Cycle time, WIP limits"],
  ["Best for","Planned build work","Support / ad-hoc reporting"]],[2000,3800,3400]));
children.push(H3("Ceremonies and the analyst's role"));
children.push(table(["Ceremony","Cadence","Your role as analyst"],
 [["Sprint planning","Sprint start","Size analysis stories; flag data dependencies"],
  ["Daily standup","Daily 15 min","Share progress & blockers (e.g., waiting on data)"],
  ["Backlog refinement","Mid-sprint","Add acceptance criteria; define 'done' for a metric"],
  ["Sprint review / demo","Sprint end","Demo the dashboard or insight to stakeholders"],
  ["Retrospective","Sprint end","Bring velocity data; propose a process fix"]],[2300,1900,5000]));
children.push(H3("Estimation & readiness"));
children.push(BULLET("Story points on the Fibonacci scale (1,2,3,5,8) — relative effort, not hours."));
children.push(BULLET("Unclear-scope analysis → a time-boxed Spike first, then a sized story."));
children.push(BULLET([T("Definition of Ready: ",{bold:true}),T("clear question, data available, acceptance criteria written.")]));
children.push(BULLET([T("Definition of Done: ",{bold:true}),T("matches validated SQL within 0.5%, documented in Confluence, peer-reviewed, demoed.")]));

// 3 Jira
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("3. Jira — Project & Backlog"));
children.push(P([T("Project key: ",{bold:true}),T("LOOP. Issue hierarchy: Epic → Story → Task / Sub-task, plus Bug and Spike. The provided backlog has 24 issues across 5 epics and 6 sprints.")]));
children.push(H3("Epics (the initiative broken into outcomes)"));
children.push(table(["Epic","Outcome"],
 [["Analytics Data Foundation","One source of truth: model, definitions, pipeline"],
  ["Growth & Retention Dashboard","Ship exec + deep-dive dashboards (Tableau & Power BI)"],
  ["Activation Funnel Analysis","Define & measure activation; find drop-off"],
  ["Churn Early-Warning System","Churn drivers + at-risk watchlist for CS"],
  ["Self-Serve Reporting Enablement","Docs, training, automated digest"]],[3000,6200]));
children.push(H3("Example story (how you write one)"));
children.push(P([T("Summary: ",{bold:true}),T("Build cohort retention heatmap")]));
children.push(P([T("Description: ",{bold:true}),T("As a PM I want a signup-month × tenure retention triangle so I can see how cohorts decay and act on it.")]));
children.push(P([T("Acceptance criteria: ",{bold:true}),T("Matches SQL Q3; colour scale legible; filterable by plan/segment; screenshot posted to Confluence.")]));
children.push(P([T("Points: ",{bold:true}),T("5   ·   Sprint: 3   ·   Labels: tableau, retention")]));
children.push(H3("Workflow (statuses)"));
children.push(P("To Do → In Progress → In Review → Done. Bugs add a Reopened path. Keep WIP low; pull the next item only when review is clear."));
children.push(H3("JQL cheat-sheet (be ready to be asked)"));
children.push(...CODE([
 "-- My open work this sprint",
 "assignee = currentUser() AND sprint in openSprints() AND status != Done",
 "",
 "-- Everything in one epic",
 'project = LOOP AND \"Epic Link\" = \"Growth & Retention Dashboard\"',
 "",
 "-- Data-quality bugs, newest first",
 "project = LOOP AND type = Bug AND labels = data-quality ORDER BY created DESC",
 "",
 "-- Unpointed stories (refinement gaps)",
 'project = LOOP AND type = Story AND \"Story Points\" is EMPTY',
 "",
 "-- Carry-over risk: in progress but sprint ending",
 "sprint in openSprints() AND status = \"In Progress\""]));
children.push(H3("How to load the backlog into your own Jira (free)"));
children.push(BULLET("Create a free Jira Software site (atlassian.com) → new Team-managed Software project, key LOOP."));
children.push(BULLET("Settings → System → External System Import → CSV → upload agile/jira_backlog_import.csv."));
children.push(BULLET("Map columns: Summary, Issue Type, Epic Link, Priority, Story Points, Sprint, Status, Labels, Description. Create the custom field 'Acceptance Criteria' or map it to Description."));
children.push(BULLET("After import: open the Board, confirm epics and sprints, and take a screenshot for your portfolio."));

// 4 Confluence
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("4. Confluence — The Documentation Space"));
children.push(P("A good analyst makes decisions findable. The Confluence space is the written half of the work — definitions, specs, and retros that stop teams from re-litigating 'what does this number mean?'."));
children.push(table(["Page","What it proves you can do"],
 [["Space Home","Organize a knowledge base with a clear index"],
  ["Analytics PRD","Turn a vague ask into scoped goals & non-goals"],
  ["Metrics Glossary","Lock definitions so numbers agree across teams"],
  ["Dashboard Spec","Translate questions into a design with a DoD"],
  ["Sprint Plan & Ceremonies","Operate on an Agile cadence"],
  ["Retrospective Notes","Reflect and improve the process with data"],
  ["Runbook","Own reliability — refresh, issues, escalation"]],[3000,6200]));
children.push(H3("Linking Jira ↔ Confluence (the habit interviewers like)"));
children.push(BULLET("Embed the Jira board / a filter on the space home so status is live."));
children.push(BULLET("Link each dashboard story to its spec page; paste the shipped screenshot back into the page (traceability)."));
children.push(BULLET("Reference the metrics glossary from every report so definitions have one home."));
children.push(H3("Load into your own Confluence (free)"));
children.push(BULLET("Create a free Confluence site; make a space 'Loopwork Analytics'."));
children.push(BULLET("Create one page per markdown file (paste the content; Confluence renders markdown on import or via the '/markdown' macro)."));
children.push(BULLET("Recreate the index table on the home page and link the pages."));

// 5 Interview
children.push(new Paragraph({children:[new PageBreak()]}));
children.push(H1("5. Interview Talk Track & Q&A"));
children.push(H3("STAR — working in an Agile team"));
children.push(BULLET([T("Situation: ",{bold:true}),T("Loopwork's analytics were ad-hoc; teams disagreed on the numbers.")]));
children.push(BULLET([T("Task: ",{bold:true}),T("Deliver a trusted dashboard on a sprint cadence with the squad.")]));
children.push(BULLET([T("Action: ",{bold:true}),T("Broke the initiative into 5 epics; wrote stories with acceptance criteria in Jira; locked metric definitions in Confluence before building; demoed each sprint; ran a retro that added a 'matches SQL' Definition of Done after a churn-tile bug.")]));
children.push(BULLET([T("Result: ",{bold:true}),T("Shipped exec + retention dashboards over six sprints; replaced spreadsheet pulls with self-serve; surfaced the activation + feature-breadth levers that cut churn from 65% to 24%.")]));
children.push(H3("Likely questions"));
children.push(BULLET("\"Scrum vs Kanban — which for an analytics team?\" — Scrum for planned build work with demos; Kanban for support/ad-hoc reporting with WIP limits. Many analytics teams blend both."));
children.push(BULLET("\"How do you write a good user story?\" — 'As a <role> I want <outcome> so that <value>', with testable acceptance criteria and a clear Definition of Done."));
children.push(BULLET("\"What goes in a story's acceptance criteria for an analysis?\" — the exact metric/definition, the data source, a correctness check (matches validated SQL), and where it's documented."));
children.push(BULLET("\"What is velocity and how do you use it?\" — average points delivered per sprint; for forecasting and spotting over-commitment, not for comparing people."));
children.push(BULLET("\"How do you keep stakeholders aligned?\" — a single metrics glossary in Confluence, sprint demos, and linking every report to its definition."));
children.push(BULLET("\"Show me a JQL you'd actually use.\" — see the cheat-sheet in Section 3 (open work, unpointed stories, data-quality bugs)."));
children.push(BULLET("\"A story is too big to finish in a sprint — what do you do?\" — split by value (thin vertical slice), or spike the unknown first, then re-estimate."));

// 6 checklist
children.push(H1("6. Setup Checklist"));
children.push(BULLET("Create a free Jira project (LOOP) and import the backlog CSV; screenshot the board & a sprint."));
children.push(BULLET("Create a free Confluence space; add the 7 pages; link the Jira board."));
children.push(BULLET("Take 3–4 clean screenshots (board, backlog, a Confluence page) for your portfolio/case study."));
children.push(BULLET("Rehearse the STAR story and the JQL answers until fluent."));
children.push(BULLET("Add 'Agile delivery (Scrum), Jira, Confluence' to your résumé skills — backed by these artifacts."));

const doc=new Document({styles:{default:{document:{run:{font:FONT,size:21}}}},
  sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:1100,bottom:1100,left:1200,right:1200}}},children}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync(require('path').join(__dirname,'Agile_Jira_Confluence_Portfolio_Kit.docx'),b);console.log('WROTE agile kit',b.length,'bytes');});

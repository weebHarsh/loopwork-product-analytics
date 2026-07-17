"""
Synthetic B2B SaaS dataset generator for "Loopwork" — a fictional team
collaboration / project management SaaS. Powers a Product Analyst portfolio
(Tableau + Power BI). Data has deliberate, defensible signal: cohorts,
activation, retention/churn drivers, MRR expansion/contraction, feature
adoption, seasonality, and support impact. Deterministic (seeded).
"""
import csv, os, random, datetime as dt
from faker import Faker

SEED = 42
random.seed(SEED)
fake = Faker(); Faker.seed(SEED)
OUT = os.path.dirname(os.path.abspath(__file__))

HISTORY_START = dt.date(2024, 7, 1)
HISTORY_END   = dt.date(2026, 6, 30)
N_ACCOUNTS    = 1500

INDUSTRIES = ["Software","Marketing Agency","E-commerce","Financial Services",
              "Healthcare","Education","Manufacturing","Consulting","Media","Non-profit"]
COUNTRIES  = [("United States",0.42),("United Kingdom",0.11),("Canada",0.08),
              ("Germany",0.07),("Australia",0.06),("India",0.09),("France",0.05),
              ("Netherlands",0.04),("Brazil",0.04),("Singapore",0.04)]
CHANNELS   = [("Organic Search",0.26),("Paid Search",0.18),("Content/Blog",0.14),
              ("Referral",0.12),("Social",0.10),("Outbound Sales",0.10),
              ("Partner",0.06),("Events",0.04)]
SIZE_BUCKETS = [("1-10",0.34),("11-50",0.30),("51-200",0.20),("201-1000",0.11),("1000+",0.05)]
PLANS = ["Free","Pro","Business","Enterprise"]
PRICE_PER_SEAT = {"Free":0,"Pro":12,"Business":22,"Enterprise":38}
FEATURES = ["Projects","Tasks","Dashboards","Automations","Integrations","Reports"]

def weighted(choices):
    vals, w = zip(*choices); return random.choices(vals, weights=w, k=1)[0]
def month_key(d): return f"{d.year:04d}-{d.month:02d}"
def add_months(d, n):
    m = d.month - 1 + n; y = d.year + m // 12; m = m % 12 + 1
    return dt.date(y, m, 1)
def movement_open(ps, start): return "new" if ps==start else "expansion"

SEASON = {1:1.15,2:1.10,3:1.20,4:1.00,5:0.95,6:0.95,7:1.05,8:1.10,9:1.20,10:1.05,11:0.95,12:0.70}

# ---------- 1. ACCOUNTS ----------
months=[]; d=HISTORY_START
while d<=HISTORY_END: months.append(d); d=add_months(d,1)
base_weights=[(1.03**i)*SEASON[m.month] for i,m in enumerate(months)]
signup_months=sorted(random.choices(months, weights=base_weights, k=N_ACCOUNTS))

accounts=[]
for i in range(N_ACCOUNTS):
    aid=10000+i; sm=signup_months[i]
    signup=min(sm+dt.timedelta(days=random.randint(0,27)), HISTORY_END)
    size=weighted(SIZE_BUCKETS); size_rank={"1-10":0,"11-50":1,"51-200":2,"201-1000":3,"1000+":4}[size]
    channel=weighted(CHANNELS)
    if channel in ("Outbound Sales","Partner","Events"):
        plan0=random.choices(PLANS,weights=[0.10,0.30,0.35,0.25])[0]
    else:
        w=[max(0.55-0.09*size_rank,0.01),0.28,0.12+0.05*size_rank,0.05+0.04*size_rank]
        plan0=random.choices(PLANS,weights=w)[0]
    accounts.append(dict(account_id=aid, account_name=fake.company(),
        industry=random.choice(INDUSTRIES), country=weighted(COUNTRIES),
        company_size=size, acquisition_channel=channel, signup_date=signup,
        plan_at_signup=plan0, size_rank=size_rank))

# ---------- 2. USERS ----------
ROLES=["Admin","Member","Viewer"]; users=[]; uid=500000
for a in accounts:
    sr=a["size_rank"]
    n_users={0:random.randint(1,4),1:random.randint(2,8),2:random.randint(4,15),
             3:random.randint(8,30),4:random.randint(15,50)}[sr]
    fit=min(1.0,max(0.05,random.betavariate(2.2,2.0)+0.06*sr+(0.08 if a["plan_at_signup"]!="Free" else -0.05)))
    a["fit"]=fit; a["n_users"]=n_users; acct_activated=0
    for j in range(n_users):
        role="Admin" if j==0 else random.choices(ROLES,weights=[0.15,0.65,0.20])[0]
        u_signup=min(a["signup_date"]+dt.timedelta(days=random.randint(0,20 if j>0 else 0)),HISTORY_END)
        p_act=min(0.97,0.35+0.5*fit+(0.08 if role=="Admin" else 0))
        act_date=""
        if random.random()<p_act:
            ad=u_signup+dt.timedelta(days=min(int(abs(random.gauss(4,3)))+1,14))
            if ad<=HISTORY_END: act_date=ad; acct_activated=1
        users.append(dict(user_id=uid, account_id=a["account_id"], signup_date=u_signup,
            role=role, is_activated=int(bool(act_date)), activation_date=act_date)); uid+=1
    a["account_activated"]=acct_activated

# ---------- 3. LIFECYCLE ----------
def seats_for(sr,plan):
    base={0:2,1:6,2:14,3:40,4:90}[sr]; mult={"Free":0.5,"Pro":0.8,"Business":1.0,"Enterprise":1.3}[plan]
    return max(1,int(base*mult*random.uniform(0.7,1.2)))

subscriptions=[]; monthly_metrics=[]; support_tickets=[]; usage_rows=[]
sub_id=900000; ticket_id=700000
for a in accounts:
    aid=a["account_id"]; fit=a["fit"]; sr=a["size_rank"]
    cur_plan=a["plan_at_signup"]; cur_seats=seats_for(sr,cur_plan); start=a["signup_date"]
    activated=a["account_activated"]; ticket_lambda=random.uniform(0.05,0.5)+0.15*sr/4
    breadth=min(1.0,max(0.1,fit*random.uniform(0.7,1.15)))
    adopted=random.sample(FEATURES,max(1,round(breadth*len(FEATURES))))
    period_start=start; period_status="new"; alive=True; tenure=0
    m=dt.date(start.year,start.month,1); last=dt.date(HISTORY_END.year,HISTORY_END.month,1)
    while alive and m<=last:
        tenure+=1; mrr=cur_seats*PRICE_PER_SEAT[cur_plan]
        base_engage=(0.15+0.7*fit)*(1 if activated else 0.4)
        active_users=max(0,int(round(a["n_users"]*base_engage*random.uniform(0.75,1.15))))
        total_events=int(active_users*(8+60*fit)*random.uniform(0.6,1.4)*(len(adopted)/len(FEATURES)+0.3))
        is_active=1 if active_users>0 else 0
        pain=0.0; n_tickets=(1+int(random.random()<0.3)) if random.random()<min(0.9,ticket_lambda) else 0
        for _ in range(n_tickets):
            cat=random.choices(["Bug","How-to","Billing","Feature Request","Onboarding","Integration"],
                weights=[0.28,0.24,0.12,0.14,0.12,0.10])[0]
            prio=random.choices(["Low","Medium","High","Urgent"],weights=[0.4,0.35,0.18,0.07])[0]
            res=round(abs(random.gauss({"Low":20,"Medium":12,"High":6,"Urgent":3}[prio],6))+1,1)
            csat=random.choices([1,2,3,4,5],weights=[0.05,0.08,0.15,0.32,0.40] if res<12 else [0.15,0.18,0.22,0.28,0.17])[0]
            cd=min(m+dt.timedelta(days=random.randint(0,27)),HISTORY_END)
            support_tickets.append(dict(ticket_id=ticket_id,account_id=aid,created_date=cd,
                category=cat,priority=prio,resolution_hours=res,csat_score=csat,
                status=random.choices(["Resolved","Closed","Open"],weights=[0.7,0.2,0.1])[0])); ticket_id+=1
            if csat<=2: pain+=0.4
            if prio in ("High","Urgent"): pain+=0.1
        if is_active:
            for f in adopted:
                fu=max(0,int(total_events*random.uniform(0.05,0.35)/max(1,len(adopted))))
                if fu>0: usage_rows.append(dict(account_id=aid,month=month_key(m),feature=f,
                    active_users=max(0,int(active_users*random.uniform(0.3,1.0))),events=fu))
        monthly_metrics.append(dict(account_id=aid,month=month_key(m),plan=cur_plan,seats=cur_seats,
            mrr=mrr,active_users=active_users,total_events=total_events,is_active=is_active,movement=period_status))
        period_status="renewal"
        hz=0.020
        if cur_plan=="Free": hz+=0.030
        if not activated: hz+=0.045
        hz+=(1-fit)*0.045+pain*0.10+(0.02 if sr<=1 else 0)-(0.010 if cur_plan in ("Business","Enterprise") else 0)-min(0.012,tenure*0.0006)
        hz=min(0.55,max(0.004,hz))
        if random.random()<hz:
            subscriptions.append(dict(subscription_id=sub_id,account_id=aid,plan=cur_plan,seats=cur_seats,
                mrr=cur_seats*PRICE_PER_SEAT[cur_plan],start_date=period_start,end_date=add_months(m,1),
                movement=movement_open(period_start,start),status="churned")); sub_id+=1
            # write a zero-MRR churn snapshot so LAG-based waterfall/NRR queries detect churn
            cm=add_months(m,1)
            if cm<=last:
                monthly_metrics.append(dict(account_id=aid,month=month_key(cm),plan=cur_plan,seats=0,
                    mrr=0,active_users=0,total_events=0,is_active=0,movement="churn"))
            alive=False; break
        prev_plan,prev_seats=cur_plan,cur_seats; change=None
        if activated and fit>0.45 and random.random()<(0.05+0.06*fit):
            cur_seats=int(cur_seats*random.uniform(1.05,1.4))+1; change="expansion"
        if activated and fit>0.6 and cur_plan!="Enterprise" and random.random()<0.03:
            cur_plan=PLANS[min(3,PLANS.index(cur_plan)+1)]; change="expansion"
        if (not activated or fit<0.35) and cur_seats>1 and random.random()<0.04:
            cur_seats=max(1,int(cur_seats*random.uniform(0.6,0.9))); change="contraction"
        if change and (cur_plan!=prev_plan or cur_seats!=prev_seats):
            subscriptions.append(dict(subscription_id=sub_id,account_id=aid,plan=prev_plan,seats=prev_seats,
                mrr=prev_seats*PRICE_PER_SEAT[prev_plan],start_date=period_start,end_date=add_months(m,1),
                movement=movement_open(period_start,start),status="changed")); sub_id+=1
            period_start=add_months(m,1); period_status=change
        m=add_months(m,1)
    if alive:
        subscriptions.append(dict(subscription_id=sub_id,account_id=aid,plan=cur_plan,seats=cur_seats,
            mrr=cur_seats*PRICE_PER_SEAT[cur_plan],start_date=period_start,end_date="",
            movement="new" if period_start==start else "expansion",status="active")); sub_id+=1
    a["churned"]=(not alive)

print("accounts",len(accounts),"| users",len(users),"| subs",len(subscriptions),
      "| monthly",len(monthly_metrics),"| usage",len(usage_rows),"| tickets",len(support_tickets))
churn_rate=sum(a["churned"] for a in accounts)/len(accounts)
act_rate=sum(a["account_activated"] for a in accounts)/len(accounts)
print(f"account churn rate={churn_rate:.1%}  activation rate={act_rate:.1%}")

def write_csv(name,rows,cols):
    with open(f"{OUT}/{name}","w",newline="") as f:
        w=csv.DictWriter(f,fieldnames=cols); w.writeheader()
        for r in rows: w.writerow({c:r.get(c,"") for c in cols})

write_csv("accounts.csv",accounts,["account_id","account_name","industry","country","company_size","acquisition_channel","signup_date","plan_at_signup"])
write_csv("users.csv",users,["user_id","account_id","signup_date","role","is_activated","activation_date"])
write_csv("subscriptions.csv",subscriptions,["subscription_id","account_id","plan","seats","mrr","start_date","end_date","movement","status"])
write_csv("monthly_account_metrics.csv",monthly_metrics,["account_id","month","plan","seats","mrr","active_users","total_events","is_active","movement"])
write_csv("feature_usage_monthly.csv",usage_rows,["account_id","month","feature","active_users","events"])
write_csv("support_tickets.csv",support_tickets,["ticket_id","account_id","created_date","category","priority","resolution_hours","csat_score","status"])
print("DONE")

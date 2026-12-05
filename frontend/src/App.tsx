import {useEffect,useState} from "react";
const API="http://localhost:4000";
export default function App(){
 const [health,setHealth]=useState("Checking API...");
 const [candidate,setCandidate]=useState<any>(null);
 const [message,setMessage]=useState("");
 useEffect(()=>{fetch(API+"/health").then(r=>r.json()).then(()=>setHealth("API connected")).catch(()=>setHealth("API unavailable — start backend"))},[]);
 async function createDemo(){
  try{
   const r=await fetch(API+"/api/candidates",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({fullName:"Demo Candidate",email:`demo${Date.now()}@example.test`,dob:"2002-01-01",district1:"Hyderabad",district2:"Rangareddy",district3:"Medchal",disability:false,needsScribe:false})});
   const data=await r.json(); if(!r.ok)throw new Error(data.error); setCandidate(data);setMessage("Candidate created. Candidate ID: "+data.id);
  }catch(e:any){setMessage(e.message)}
 }
 return <main><header><div className="brand">PH</div><div><h1>ParikshaHub</h1><p>Recruitment examination management platform</p></div><span className="status">{health}</span></header>
 <section className="hero"><div><p className="eyebrow">SAPTAGIRI STATE RECRUITMENT BOARD</p><h2>One platform.<br/><em>Every examination.</em></h2><p className="sub">A transparent, reliable workflow from application to final selection.</p><button onClick={createDemo}>Create demo candidate</button>{message&&<p className="notice">{message}</p>}</div><div className="panel"><h3>Platform overview</h3>{[["01","Applications","Candidate registration"],["02","Payments","Idempotent payment callbacks"],["03","Allocation","Capacity and accessibility aware"],["04","Admit cards","Asynchronous generation"],["05","Evaluation","Versioned answer keys and scoring"],["06","Results","Auditable candidate results"]].map(x=><div className="row" key={x[0]}><b>{x[0]}</b><div><strong>{x[1]}</strong><small>{x[2]}</small></div><span>↗</span></div>)}</div></section>
 <section className="cards"><article><small>ARCHITECTURE</small><h3>Event-driven core</h3><p>Express API, RabbitMQ jobs, PostgreSQL records and Redis-ready infrastructure.</p></article><article><small>RELIABILITY</small><h3>Failure-aware workflows</h3><p>Idempotency keys, deterministic allocation, retries and audit history.</p></article><article><small>OPERATIONS</small><h3>Local-first setup</h3><p>Docker Compose infrastructure with repeatable automated domain tests.</p></article></section>
 <footer>ParikshaHub · Engineering assessment MVP · Demo data only</footer></main>
}
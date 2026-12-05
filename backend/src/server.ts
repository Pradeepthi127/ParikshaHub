import "dotenv/config";
import express from "express";
import cors from "cors";
import { z } from "zod";
import { prisma } from "./db.js";
import { publish } from "./broker.js";
import { allocateDeterministically } from "./domain/allocation.js";
import { scoreAnswers } from "./domain/scoring.js";

const app = express();
app.use(cors()); app.use(express.json({limit:"2mb"}));
app.get("/health", (_req,res)=>res.json({ok:true,service:"parikshahub-api"}));

app.post("/api/candidates", async (req,res,next)=>{
  try {
    const body=z.object({fullName:z.string().min(2),email:z.string().email(),dob:z.string(),district1:z.string(),district2:z.string(),district3:z.string(),disability:z.boolean().default(false),needsScribe:z.boolean().default(false)}).parse(req.body);
    const candidate=await prisma.candidate.create({data:{...body,dob:new Date(body.dob)}});
    await prisma.auditEvent.create({data:{type:"CANDIDATE_REGISTERED",aggregate:candidate.id,payload:{email:candidate.email}}});
    res.status(201).json(candidate);
  } catch(e){next(e);}
});

app.post("/api/payments/callback", async(req,res,next)=>{
  try {
    const b=z.object({candidateId:z.string(),gatewayRef:z.string(),status:z.enum(["SUCCESS","FAILED"])}).parse(req.body);
    const existing=await prisma.payment.findUnique({where:{candidateId:b.candidateId}});
    if(existing?.status==="SUCCESS") return res.json({accepted:true,duplicate:true,payment:existing});
    const payment=await prisma.payment.upsert({where:{candidateId:b.candidateId},create:{candidateId:b.candidateId,amount:500,status:b.status,gatewayRef:b.gatewayRef,idempotencyKey:`exam-fee:${b.candidateId}`},update:{status:b.status,gatewayRef:b.gatewayRef}});
    await prisma.auditEvent.create({data:{type:"PAYMENT_"+b.status,aggregate:b.candidateId,payload:{gatewayRef:b.gatewayRef}}});
    res.json({accepted:true,payment});
  } catch(e){next(e);}
});

app.post("/api/centres", async(req,res,next)=>{
  try { const b=z.object({name:z.string(),district:z.string(),shift:z.number().int().min(1).max(3),capacity:z.number().int().positive(),accessible:z.boolean().default(false),scribeSlots:z.number().int().nonnegative().default(0)}).parse(req.body); res.status(201).json(await prisma.centre.create({data:b})); } catch(e){next(e);}
});

app.post("/api/allocations/run", async(_req,res,next)=>{
  try {
    const applicants=await prisma.candidate.findMany({where:{payment:{status:"SUCCESS"}},orderBy:[{createdAt:"asc"},{id:"asc"}]});
    const centres=await prisma.centre.findMany({orderBy:{id:"asc"}});
    const plan=allocateDeterministically(applicants,centres);
    await prisma.$transaction(async tx=>{
      for(const a of plan) await tx.allocation.upsert({where:{candidateId:a.candidateId},create:a,update:{centreId:a.centreId,shift:a.shift}});
      await tx.auditEvent.create({data:{type:"ALLOCATION_COMPLETED",aggregate:"exam",payload:{allocated:plan.length,eligible:applicants.length}}});
    });
    res.json({allocated:plan.length,unallocated:applicants.length-plan.length,allocations:plan});
  } catch(e){next(e);}
});

app.post("/api/admit-cards/generate", async(req,res,next)=>{
  try { const b=z.object({candidateId:z.string()}).parse(req.body); await publish("admit-card.generate",b); res.status(202).json({queued:true,...b}); } catch(e){next(e);}
});
app.get("/api/admit-cards/:candidateId", async(req,res,next)=>{
  try { const card=await prisma.admitCard.findUnique({where:{candidateId:req.params.candidateId},include:{candidate:{include:{allocation:{include:{centre:true}}}}}}); if(!card)return res.status(404).json({status:"PENDING_OR_NOT_FOUND"}); res.json(card); } catch(e){next(e);}
});

app.post("/api/sheets/upload", async(req,res,next)=>{
  try {
    const b=z.object({candidateId:z.string(),batchId:z.string(),checksum:z.string(),answers:z.record(z.string())}).parse(req.body);
    const sheet=await prisma.answerSheet.upsert({where:{batchId_checksum:{batchId:b.batchId,checksum:b.checksum}},create:b,update:{}});
    res.status(202).json({accepted:true,sheet});
  } catch(e){next(e);}
});
app.post("/api/scoring/keys", async(req,res,next)=>{
  try { const b=z.object({version:z.number().int().positive(),answers:z.record(z.string()),dropped:z.array(z.string()).default([])}).parse(req.body); res.status(201).json(await prisma.answerKey.create({data:b})); } catch(e){next(e);}
});
app.post("/api/scoring/run", async(req,res,next)=>{
  try {
    const b=z.object({keyVersion:z.number().int().positive()}).parse(req.body);
    const key=await prisma.answerKey.findUniqueOrThrow({where:{version:b.keyVersion}});
    const sheets=await prisma.answerSheet.findMany({where:{status:"RECEIVED"}});
    let scored=0;
    for(const sheet of sheets) {
      const candidate=await prisma.candidate.findUnique({where:{id:sheet.candidateId}});
      if(!candidate) continue;
      const result=scoreAnswers(sheet.answers as Record<string,string>,key.answers as Record<string,string>,key.dropped as string[]);
      await prisma.result.upsert({where:{candidateId:candidate.id},create:{candidateId:candidate.id,rawMarks:result.marks,keyVersion:b.keyVersion,explanation:result},update:{rawMarks:result.marks,keyVersion:b.keyVersion,revision:{increment:1},explanation:result}});
      await prisma.answerSheet.update({where:{id:sheet.id},data:{status:"SCORED"}}); scored++;
    }
    res.json({scored,keyVersion:b.keyVersion});
  } catch(e){next(e);}
});
app.get("/api/results/:candidateId",async(req,res,next)=>{
  try { const result=await prisma.result.findUnique({where:{candidateId:req.params.candidateId}}); if(!result)return res.status(404).json({message:"Result not published"}); res.json(result); } catch(e){next(e);}
});

app.use((err:any,_req:any,res:any,_next:any)=>{ console.error(err); res.status(err?.name==="ZodError"?400:500).json({error:err.message||"Internal server error"}); });
const port=Number(process.env.PORT||4000);
app.listen(port,()=>console.log(`ParikshaHub API listening on ${port}`));

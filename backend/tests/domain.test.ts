import { describe,it,expect } from "vitest";
import { allocateDeterministically } from "../src/domain/allocation.js";
import { scoreAnswers } from "../src/domain/scoring.js";

describe("allocation invariants",()=>{
 it("never exceeds capacity and is deterministic",()=>{
  const people=Array.from({length:5},(_,i)=>({id:`p${i}`,district1:"A",district2:"B",district3:"C",disability:false,needsScribe:false,createdAt:new Date(i)}));
  const centres=[{id:"c1",district:"A",capacity:2,accessible:true,scribeSlots:0,shift:1},{id:"c2",district:"B",capacity:2,accessible:true,scribeSlots:0,shift:1}];
  const first=allocateDeterministically(people,centres),second=allocateDeterministically(people,centres);
  expect(first).toEqual(second); expect(first).toHaveLength(4);
  expect(first.filter(x=>x.centreId==="c1").length).toBeLessThanOrEqual(2);
  expect(first.filter(x=>x.centreId==="c2").length).toBeLessThanOrEqual(2);
 });
 it("respects disability accessibility and scribe capacity",()=>{
  const people=[{id:"p",district1:"A",district2:"B",district3:"C",disability:true,needsScribe:true,createdAt:new Date()}];
  const centres=[{id:"x",district:"A",capacity:5,accessible:false,scribeSlots:5,shift:1},{id:"y",district:"B",capacity:5,accessible:true,scribeSlots:1,shift:2}];
  expect(allocateDeterministically(people,centres)[0].centreId).toBe("y");
 });
});
describe("scoring",()=>{
 it("applies +1, -0.25, blank 0 and dropped +1",()=>{
  expect(scoreAnswers({q1:"A",q2:"C",q3:""},{q1:"A",q2:"B",q3:"D"},["q3"])).toMatchObject({marks:1.75,correct:2,wrong:1,blank:0});
 });
});

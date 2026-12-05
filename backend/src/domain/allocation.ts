type Applicant = { id:string; district1:string; district2:string; district3:string; disability:boolean; needsScribe:boolean; createdAt:Date };
type Centre = { id:string; district:string; capacity:number; accessible:boolean; scribeSlots:number; shift:number };
export function allocateDeterministically(applicants:Applicant[], centres:Centre[]) {
  const ordered = [...applicants].sort((a,b)=>a.createdAt.getTime()-b.createdAt.getTime() || a.id.localeCompare(b.id));
  const remaining = new Map(centres.map(c=>[c.id,c.capacity]));
  const scribe = new Map(centres.map(c=>[c.id,c.scribeSlots]));
  const result:{candidateId:string;centreId:string;shift:number}[] = [];
  for (const a of ordered) {
    const preferences = [a.district1,a.district2,a.district3];
    const chosen = centres.filter(c=>preferences.includes(c.district) && (remaining.get(c.id) ?? 0)>0 && (!a.disability || c.accessible) && (!a.needsScribe || (scribe.get(c.id) ?? 0)>0))
      .sort((x,y)=>preferences.indexOf(x.district)-preferences.indexOf(y.district) || x.id.localeCompare(y.id))[0];
    if (!chosen) continue;
    remaining.set(chosen.id, remaining.get(chosen.id)!-1);
    if (a.needsScribe) scribe.set(chosen.id, scribe.get(chosen.id)!-1);
    result.push({candidateId:a.id,centreId:chosen.id,shift:chosen.shift});
  }
  return result;
}

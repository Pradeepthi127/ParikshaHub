export function scoreAnswers(candidate:Record<string,string>, key:Record<string,string>, dropped:string[] = []) {
  let marks = 0, correct = 0, wrong = 0, blank = 0;
  for (const [q, expected] of Object.entries(key)) {
    if (dropped.includes(q)) { marks += 1; correct++; continue; }
    const answer = candidate[q];
    if (!answer) blank++;
    else if (answer.split("|").some(x=>x.trim()===expected)) { marks += 1; correct++; }
    else { marks -= 0.25; wrong++; }
  }
  return { marks:Number(marks.toFixed(2)), correct, wrong, blank };
}

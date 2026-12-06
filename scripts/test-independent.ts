import { INDEPENDENT_CASES } from "./independent-cases";
import { runDeterministicPipeline } from "../src/lib/analyzer/pipeline";

let tp50 = 0, fp50 = 0, tn50 = 0, fn50 = 0;
let tp25 = 0, fp25 = 0, tn25 = 0, fn25 = 0;
const failing: string[] = [];
let benignFail = false;

for (const c of INDEPENDENT_CASES) {
  const res = runDeterministicPipeline(c.text);
  const s50 = res.totalScore >= 50;
  const s25 = res.totalScore >= 25;

  if (c.scam && s50) tp50++;
  else if (c.scam && !s50) fn50++;
  else if (!c.scam && s50) fp50++;
  else tn50++;

  if (c.scam && s25) tp25++;
  else if (c.scam && !s25) fn25++;
  else if (!c.scam && s25) fp25++;
  else tn25++;

  const targetMin = c.id === "S10" ? 25 : 50;
  if (c.scam && res.totalScore < targetMin) {
    failing.push(`${c.id} (score=${res.totalScore}, need>=${targetMin})`);
  }
  if (!c.scam && (res.totalScore >= 25 || res.level === "critical")) {
    failing.push(`${c.id} (BENIGN score=${res.totalScore}, level=${res.level})`);
    benignFail = true;
  }
}

console.log(`>=50: TP=${tp50} FP=${fp50} TN=${tn50} FN=${fn50}`);
console.log(`>=25: TP=${tp25} FP=${fp25} TN=${tn25} FN=${fn25}`);
console.log(`Failing (${failing.length}): ${failing.join(", ") || "none"}`);

if (benignFail) {
  process.exit(1);
}

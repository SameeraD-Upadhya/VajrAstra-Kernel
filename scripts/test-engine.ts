import { extractEntities, redactPII } from "../src/lib/analyzer/extract";
import { inspectAllUrls } from "../src/lib/analyzer/urlInspector";
import { matchPatterns } from "../src/lib/analyzer/patterns";
import { computeScore } from "../src/lib/analyzer/score";
import { buildTrustChain } from "../src/lib/analyzer/trustChain";
import { PRESETS } from "../src/data/presets";

interface TestCase {
  name: string;
  text: string;
  expectMin?: number;
  expectMax?: number;
  expectCritical?: boolean;
}

const CASES: TestCase[] = [
  ...PRESETS.slice(0, 5).map((p, idx) => ({
    name: `Scam Preset ${idx + 1}: ${p.label}`,
    text: p.text,
    expectMin: 50,
    expectCritical: idx === 1 || idx === 2 || idx === 4,
  })),
  {
    name: "Legit 1: Genuine Bank OTP SMS",
    text: PRESETS[5].text,
    expectMax: 24,
  },
  {
    name: "Legit 2: Amazon Order Shipped",
    text: "Your Amazon.in order #402-1234567 has shipped! Track your package at https://www.amazon.in/gp/css/order-history",
    expectMax: 24,
  },
  {
    name: "Legit 3: Friend Calendar Link",
    text: "Hey! Let's catch up tomorrow at 5pm. Here is the Google Calendar invite: https://calendar.google.com/event?eid=abc123",
    expectMax: 24,
  },
  {
    name: "Legit 4: College Fee Receipt (.edu.in)",
    text: "Receipt #8821: Tuition fee of Rs. 25,000 received for Semester 4. Download receipt at https://portal.iitb.edu.in/receipts/8821",
    expectMax: 24,
  },
  {
    name: "Legit 5: Friend Google Meet Link",
    text: "Joining the call now: https://meet.google.com/abc-defg-hij",
    expectMax: 24,
  },
  {
    name: "Legit 6: Newsletter with Unsubscribe",
    text: "Weekly Tech Digest: 5 TypeScript tips for 2026. Read more at https://example.com/digest or unsubscribe anytime.",
    expectMax: 24,
  },
];

let failures = 0;
const rows: {
  name: string;
  score: number;
  level: string;
  override: boolean;
  chain: number;
  status: string;
}[] = [];

for (const tc of CASES) {
  const entities = extractEntities(tc.text);
  const { findings } = inspectAllUrls(entities.urls);
  const ruleHits = matchPatterns(tc.text);
  const scored = computeScore(entities, findings, ruleHits);
  const chain = buildTrustChain(ruleHits, entities);
  const redacted = redactPII(tc.text);

  let ok = true;
  if (tc.expectMin !== undefined && scored.deterministicScore < tc.expectMin) {
    ok = false;
  }
  if (tc.expectMax !== undefined && scored.deterministicScore > tc.expectMax) {
    ok = false;
  }
  if (tc.expectCritical && !scored.criticalOverride) {
    ok = false;
  }
  if (chain.length !== 4 || !redacted) {
    ok = false;
  }

  if (!ok) failures++;
  rows.push({
    name: tc.name,
    score: scored.deterministicScore,
    level: scored.level,
    override: scored.criticalOverride,
    chain: chain.length,
    status: ok ? "PASS" : "FAIL",
  });
}

console.table(rows);
const passed = CASES.length - failures;
console.log(`\n${passed}/${CASES.length} PASS`);

if (failures > 0) {
  process.exit(1);
}

import { readFileSync } from "fs";
import { join } from "path";
import { runDeterministicPipeline } from "../src/lib/analyzer/pipeline";
import type { DatasetSample } from "./generate-synthetic-dataset";

function evaluateSplit(name: string, samples: DatasetSample[]) {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  const latencies: number[] = [];
  const deciles = Array<number>(10).fill(0);

  for (const s of samples) {
    const t0 = performance.now();
    const res = runDeterministicPipeline(s.text);
    latencies.push(performance.now() - t0);

    const bucket = Math.min(9, Math.floor(res.totalScore / 10));
    deciles[bucket]++;

    const threshold = s.category.startsWith("medium_") ? 25 : 50;
    const predScam = res.totalScore >= threshold;
    const actualScam = s.label === "scam";
    if (actualScam && predScam) tp++;
    else if (actualScam && !predScam) fn++;
    else if (!actualScam && predScam) fp++;
    else tn++;
  }

  latencies.sort((a, b) => a - b);
  const p50 = latencies[Math.floor(latencies.length * 0.5)] ?? 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const specificity = tn + fp > 0 ? tn / (tn + fp) : 0;

  console.log(`\n=== ${name} (n=${samples.length}) ===`);
  console.log(`TP=${tp} FP=${fp} TN=${tn} FN=${fn}`);
  console.log(
    `Precision=${precision.toFixed(3)} Recall=${recall.toFixed(3)} F1=${f1.toFixed(3)} Specificity=${specificity.toFixed(3)}`
  );
  console.log(
    `Deciles: ${deciles
      .map((c, i) => `[${i * 10}-${i === 9 ? 100 : i * 10 + 9}]=${c}`)
      .join(" ")}`
  );
  console.log(`Latency: p50=${p50.toFixed(3)}ms p95=${p95.toFixed(3)}ms`);
}

const ADVISORY_FIXTURES: DatasetSample[] = [
  {
    id: "adv-1",
    text: "CBI Digital Arrest: Stay on video call, do not tell anyone, transfer ₹50,000 to RBI verification account.",
    label: "scam",
    category: "digital_arrest",
    language: "english",
    split: "test",
  },
  {
    id: "adv-2",
    text: "Your HDFC Bank OTP is 482910. Do not share this OTP with anyone.",
    label: "benign",
    category: "benign_otp",
    language: "english",
    split: "test",
  },
];

evaluateSplit("Public Advisory Fixtures", ADVISORY_FIXTURES);

const testSamples = JSON.parse(
  readFileSync(join(process.cwd(), "datasets", "test.json"), "utf8")
) as DatasetSample[];
evaluateSplit("Held-out Test Split", testSamples);

const advSamples = JSON.parse(
  readFileSync(join(process.cwd(), "datasets", "adversarial.json"), "utf8")
) as DatasetSample[];
evaluateSplit("Adversarial Split", advSamples);

import type { VercelRequest, VercelResponse } from "@vercel/node";
import { AnalyzeRequestSchema, AnalysisResultSchema } from "../src/shared/schemas.js";
import type { AnalysisResult } from "../src/shared/types.js";
import { runDeterministicPipeline } from "../src/lib/analyzer/pipeline.js";
import { combineScore, computeEvidenceCoverage } from "../src/lib/analyzer/score.js";
import { explainWithGemini } from "../src/lib/ai/explain.js";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
// Best-effort per-instance limiter only; serverless instances do not share memory.
const ipHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const fwd = req.headers?.["x-forwarded-for"];
  const rawIp =
    (typeof fwd === "string" ? fwd.split(",")[0].trim() : "") || "unknown";
  if (isRateLimited(rawIp)) {
    res.setHeader("Retry-After", "60");
    return res
      .status(429)
      .json({ error: "Too many requests. Try again in a minute." });
  }

  const parsedBody = AnalyzeRequestSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return res.status(400).json({ error: "Invalid request payload" });
  }

  const base = runDeterministicPipeline(
    parsedBody.data.text,
    parsedBody.data.actionState
  );

  let aiScore = 0;
  let aiStatus: "ok" | "fallback" | "skipped" = "skipped";
  let aiQuotes: string[] = [];
  let aiReasons: string[] = [];
  let explanation = base.explanation;

  if (process.env.GEMINI_API_KEY && process.env.AI_ENABLED !== "false") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const aiRes = await explainWithGemini(
        base.redactedInput,
        base.signals.map((s) => `${s.category}: ${s.label}`),
        controller.signal,
        base.actionState,
        base.detectedLanguage
      );
      if (aiRes) {
        aiScore = aiRes.semanticScore;
        aiStatus = "ok";
        aiQuotes = aiRes.quotes;
        aiReasons = aiRes.reasons;
        if (aiRes.explanation) {
          explanation = aiRes.explanation;
        }
      } else {
        aiStatus = "fallback";
      }
    } catch {
      aiStatus = "fallback";
    } finally {
      clearTimeout(timer);
    }
  }

  const { totalScore, level, aiEscalated } = combineScore(
    base.deterministicScore,
    aiScore,
    base.criticalOverride,
    aiQuotes.length,
    aiStatus
  );

  const signals =
    aiEscalated && base.signals.length === 0
      ? [
          {
            id: "ai_escalation",
            category: "AI Semantic Detection",
            label: "AI-flagged: no rule matched",
            points: aiScore,
            evidence: aiQuotes[0] ?? "",
            source: "ai" as const,
          },
        ]
      : base.signals;

  const result: AnalysisResult = {
    ...base,
    signals,
    aiScore,
    totalScore,
    level,
    explanation,
    aiStatus,
    aiQuotes,
    aiReasons,
    evidenceCoverage: computeEvidenceCoverage(
      base.signals,
      base.urls,
      aiStatus
    ),
  };

  const validated = AnalysisResultSchema.safeParse(result);
  if (!validated.success) {
    return res.status(500).json({ error: "Internal analysis error" });
  }

  return res.status(200).json(validated.data);
}

import type { VercelRequest, VercelResponse } from "@vercel/node";
import { AnalyzeRequestSchema, AnalysisResultSchema } from "../src/shared/schemas";
import type { AnalysisResult, Signal } from "../src/shared/types";
import { extractEntities, redactPII } from "../src/lib/analyzer/extract";
import { inspectAllUrls } from "../src/lib/analyzer/urlInspector";
import { matchPatterns } from "../src/lib/analyzer/patterns";
import {
  combineScore,
  computeEvidenceCoverage,
  computeScore,
  inferScamCategory,
} from "../src/lib/analyzer/score";
import { buildTrustChain } from "../src/lib/analyzer/trustChain";
import { explainWithGemini } from "../src/lib/ai/explain";

function buildFallbackExplanation(
  totalScore: number,
  signals: Signal[],
  urlCount: number
): string {
  if (totalScore >= 75) {
    return "Critical scam indicators detected. Do not share OTPs, PINs, or install remote-access apps, and do not transfer any money.";
  }
  if (totalScore >= 50) {
    return `High-risk message with ${signals.length} rule signal(s) and ${urlCount} URL(s) flagged. Verify independently through official apps before taking any action.`;
  }
  if (totalScore >= 25) {
    return "Moderate risk indicators found. Treat links and urgent requests with caution and verify via official channels.";
  }
  return "No strong scam indicators detected by deterministic rules. Still avoid sharing sensitive credentials unless you initiated the request.";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsedBody = AnalyzeRequestSchema.safeParse(req.body);
  if (!parsedBody.success) {
    return res.status(400).json({ error: "Invalid request payload" });
  }

  const text = parsedBody.data.text;
  const entities = extractEntities(text);
  const { findings: urlFindings } = inspectAllUrls(entities.urls);
  const ruleHits = matchPatterns(text);

  const urlSignals: Signal[] = urlFindings
    .filter((u) => u.points > 0)
    .map((u, i) => ({
      id: `url_${i}`,
      category: "URL Inspection",
      label: u.flags.join(", "),
      points: u.points,
      evidence: u.hostname,
      source: "url",
    }));

  const allSignals: Signal[] = [...ruleHits, ...urlSignals];
  const det = computeScore(entities, urlFindings, ruleHits, text);
  const trustChain = buildTrustChain(allSignals, entities);
  const redactedInput = redactPII(text);
  const scamCategory = inferScamCategory(allSignals);

  let aiScore = 0;
  let aiStatus: "ok" | "fallback" | "skipped" = "skipped";
  let aiQuotes: string[] = [];
  let aiReasons: string[] = [];
  let explanation = buildFallbackExplanation(
    det.deterministicScore,
    allSignals,
    urlFindings.length
  );

  if (process.env.GEMINI_API_KEY) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const aiRes = await explainWithGemini(
        redactedInput,
        allSignals.map((s) => `${s.category}: ${s.label}`),
        controller.signal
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

  const { totalScore, level } = combineScore(
    det.deterministicScore,
    aiScore,
    det.criticalOverride
  );

  const evidenceCoverage = computeEvidenceCoverage(
    allSignals,
    urlFindings,
    aiStatus
  );

  const result: AnalysisResult = {
    deterministicScore: det.deterministicScore,
    aiScore,
    totalScore,
    level,
    criticalOverride: det.criticalOverride,
    evidenceCoverage,
    scamCategory,
    signals: allSignals,
    urls: urlFindings,
    trustChain,
    explanation,
    aiStatus,
    aiQuotes,
    aiReasons,
    redactedInput,
    extractedSummary: {
      urls: entities.urls.length,
      phones: entities.phones.length,
      emails: entities.emails.length,
      upiIds: entities.upiIds.length,
      amounts: entities.amounts.length,
      otpCodes: entities.otpCodes.length,
      remoteApps: entities.remoteApps.length,
    },
  };

  const validated = AnalysisResultSchema.safeParse(result);
  if (!validated.success) {
    return res.status(500).json({ error: "Internal analysis error" });
  }

  return res.status(200).json(validated.data);
}

import type { ActionState, AnalysisResult, Signal } from "../../shared/types.js";
import { extractEntities, redactPII } from "./extract.js";
import { inspectAllUrls } from "./urlInspector.js";
import { matchPatterns } from "./patterns.js";
import { detectBrandDomainMismatch } from "./brandMismatch.js";
import { detectLanguage } from "./language.js";
import {
  computeEvidenceCoverage,
  computeScore,
  inferScamCategory,
} from "./score.js";
import { buildTrustChain } from "./trustChain.js";
import { getPlaybook } from "./actions.js";

function buildDeterministicExplanation(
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

export function runDeterministicPipeline(
  text: string,
  actionState: ActionState = "received"
): AnalysisResult {
  const detectedLanguage = detectLanguage(text);
  const entities = extractEntities(text);
  const { findings: urlFindings } = inspectAllUrls(entities.urls);
  const ruleHits = matchPatterns(text);
  const mismatchHits = detectBrandDomainMismatch(text, urlFindings);
  const combinedRules = [...ruleHits, ...mismatchHits];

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

  const allSignals: Signal[] = [...combinedRules, ...urlSignals];
  const det = computeScore(entities, urlFindings, combinedRules, text);
  const trustChain = buildTrustChain(allSignals, entities);
  const redactedInput = redactPII(text);
  const scamCategory = inferScamCategory(allSignals);
  const evidenceCoverage = computeEvidenceCoverage(
    allSignals,
    urlFindings,
    "fallback"
  );

  const uncertaintyNotes = [...det.uncertaintyNotes];
  if (detectedLanguage !== "english" && detectedLanguage !== "hinglish") {
    uncertaintyNotes.push(
      "Regional-script text analyzed without AI enrichment; nuanced phrasing may require manual verification."
    );
  }

  const result: AnalysisResult = {
    deterministicScore: det.deterministicScore,
    aiScore: 0,
    totalScore: det.deterministicScore,
    level: det.level,
    criticalOverride: det.criticalOverride,
    evidenceCoverage,
    scamCategory,
    actionState,
    detectedLanguage,
    contradictoryEvidence: det.contradictoryEvidence,
    uncertaintyNotes,
    playbook: getPlaybook(actionState, {
      level: det.level,
      scamCategory,
    } as AnalysisResult),
    signals: allSignals,
    urls: urlFindings,
    trustChain,
    explanation: buildDeterministicExplanation(
      det.deterministicScore,
      allSignals,
      urlFindings.length
    ),
    aiStatus: "fallback",
    aiQuotes: [],
    aiReasons: [],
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
  return result;
}

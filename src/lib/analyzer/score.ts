import type {
  EvidenceCoverage,
  RiskLevel,
  Signal,
  UrlFinding,
} from "../../shared/types.js";
import type { ExtractedEntities } from "./extract.js";
import { RULE_WEIGHT_BY_ID } from "./patterns.js";

export interface ScoreResult {
  deterministicScore: number;
  level: RiskLevel;
  criticalOverride: boolean;
  contradictoryEvidence: string[];
  uncertaintyNotes: string[];
}

export function levelFromScore(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "medium";
  return "low";
}

export function inferScamCategory(signals: Signal[]): string {
  const ids = new Set(signals.map((s) => s.id));
  if (ids.has("digital_arrest") || ids.has("escrow_deposit_coercion")) {
    return "Digital Arrest / Legal Extortion";
  }
  if (ids.has("sextortion_blackmail")) return "Sextortion / Blackmail";
  if (ids.has("upi_collect_refund") || ids.has("fake_incoming_payment")) {
    return "UPI Collect / Refund Scam";
  }
  if (ids.has("remote_access_app")) return "Remote-Access Device Takeover";
  if (ids.has("utility_disconnect")) return "Utility Disconnection Scam";
  if (
    ids.has("kyc_block") ||
    ids.has("hinglish_scam_pressure") ||
    ids.has("sim_pan_deactivation")
  ) {
    return "KYC / Account Block Phishing";
  }
  if (ids.has("parcel_customs") || ids.has("courier_redelivery_address")) {
    return "Parcel / Customs / e-Challan Scam";
  }
  if (ids.has("job_investment") || ids.has("instant_loan_lure")) {
    return "Job / Investment / Loan Fraud";
  }
  if (ids.has("prize_lottery")) return "Prize / Cashback Lure";
  if (ids.has("credential_request")) return "Credential / OTP Harvesting";
  if (ids.has("brand_domain_mismatch")) return "Brand-Domain Spoofing";
  if (signals.some((s) => s.source === "url")) return "Suspicious Link / Phishing";
  return "General / Unclassified";
}

export function computeEvidenceCoverage(
  signals: Signal[],
  _urlFindings: UrlFinding[],
  aiStatus: "ok" | "fallback" | "skipped"
): EvidenceCoverage {
  // Flagged URLs are already included in signals with source === "url"
  const count = signals.length;
  if (count >= 3 || (count >= 2 && aiStatus === "ok")) return "high";
  if (count >= 1 || aiStatus === "ok") return "medium";
  return "limited";
}

export function computeScore(
  entities: ExtractedEntities,
  urlFindings: UrlFinding[],
  ruleHits: Signal[],
  rawText = ""
): ScoreResult {
  const ruleIds = new Set(ruleHits.map((s) => s.id));
  const weights: number[] = [];

  for (const hit of ruleHits) {
    const w =
      hit.id === "brand_domain_mismatch"
        ? 0.55
        : RULE_WEIGHT_BY_ID[hit.id] ?? Math.min(0.75, hit.points / 100);
    weights.push(w);
  }

  for (const u of urlFindings) {
    if (u.points > 0) {
      weights.push(Math.min(0.82, u.points / 34));
    }
  }

  let rawScore =
    weights.length === 0
      ? 0
      : Math.round(100 * (1 - weights.reduce((acc, w) => acc * (1 - w), 1)));

  const contradictoryEvidence: string[] = [];
  if (
    urlFindings.length > 0 &&
    urlFindings.every((u) => u.officialDomain && u.flags.length === 0)
  ) {
    contradictoryEvidence.push("Links only to recognized official domain");
  }
  if (
    /\b(?:do not|don't|never)\s+share\b[^.\n]{0,30}\b(?:otp|pin|cvv)\b/i.test(
      rawText
    )
  ) {
    contradictoryEvidence.push(
      "Contains standard bank warning not to share OTP"
    );
  }
  if (
    /\b(?:debited|credited)\b[^.\n]{0,40}\b(?:a\/c|acct|account)\s*(?:xx|\*+)?\d{3,4}\b/i.test(
      rawText
    ) &&
    urlFindings.every((u) => u.flags.length === 0)
  ) {
    contradictoryEvidence.push("Matches standard bank debit/credit alert format");
  }

  const isEducationalContext =
    /\b(?:cyber\s*(?:safety|awareness)|scam\s+alert\s+tip|beware\s+of\s+scammers|how\s+scammers|example\s+of\s+a\s+scam|stay\s+safe\s+from|cautions\s+the\s+public|never\s+share\s+otp|do\s+not\s+install\s+(?:anydesk|teamviewer))\b/i.test(
      rawText
    ) &&
    urlFindings.every((u) => u.officialDomain || u.flags.length === 0) &&
    entities.phones.length === 0;

  if (isEducationalContext) {
    contradictoryEvidence.push(
      "Framed as educational/awareness commentary rather than an active demand"
    );
  }

  const hasActiveCompromise =
    !isEducationalContext &&
    (ruleIds.has("credential_request") ||
      ruleIds.has("remote_access_app") ||
      ruleIds.has("upi_collect_refund") ||
      ruleIds.has("brand_domain_mismatch") ||
      (ruleIds.has("digital_arrest") &&
        (entities.amounts.length > 0 || entities.upiIds.length > 0)) ||
      entities.remoteApps.length > 0);

  if (isEducationalContext) {
    rawScore = Math.round(rawScore * 0.25);
  } else if (contradictoryEvidence.length > 0 && !hasActiveCompromise) {
    const factor = contradictoryEvidence.length >= 2 ? 0.35 : 0.5;
    rawScore = Math.round(rawScore * factor);
  }

  const uncertaintyNotes: string[] = [];
  if (ruleHits.length === 0 && urlFindings.length === 0) {
    uncertaintyNotes.push(
      "Short or ambiguous text with limited forensic signals."
    );
  }
  if (urlFindings.length > 0) {
    uncertaintyNotes.push(
      "URLs were inspected lexically only; live webpage content and domain WHOIS were not fetched."
    );
    let nonUrlText = rawText;
    for (const u of urlFindings) {
      nonUrlText = nonUrlText.replace(u.raw, "");
    }
    if (nonUrlText.trim().length < 15) {
      uncertaintyNotes.push(
        "Message context is absent; lexical URL checks alone cannot verify whether a site is compromised."
      );
    }
  }

  const criticalOverride = hasActiveCompromise && rawScore >= 75;

  return {
    deterministicScore: Math.max(0, Math.min(100, rawScore)),
    level: levelFromScore(rawScore),
    criticalOverride,
    contradictoryEvidence,
    uncertaintyNotes,
  };
}

export function combineScore(
  deterministicScore: number,
  aiScore: number,
  _criticalOverride: boolean,
  verifiedQuotesCount = 0,
  aiStatus: "ok" | "fallback" | "skipped" = "skipped"
): { totalScore: number; level: RiskLevel; aiEscalated: boolean } {
  const clampedAi = Math.max(0, Math.min(15, Math.round(aiScore)));
  let totalScore = Math.max(0, Math.min(100, deterministicScore + clampedAi));
  let aiEscalated = false;
  if (aiStatus === "ok" && clampedAi >= 10 && verifiedQuotesCount >= 2 && totalScore < 25) {
    totalScore = 25;
    aiEscalated = true;
  }
  return {
    totalScore,
    level: levelFromScore(totalScore),
    aiEscalated,
  };
}

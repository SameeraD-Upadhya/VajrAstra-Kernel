import type {
  EvidenceCoverage,
  RiskLevel,
  Signal,
  UrlFinding,
} from "../../shared/types";
import type { ExtractedEntities } from "./extract";
import { RULE_BUCKET_BY_ID, type ScoreBucket } from "./patterns";

export interface ScoreResult {
  deterministicScore: number;
  level: RiskLevel;
  criticalOverride: boolean;
}

const BUCKET_CAPS: Record<ScoreBucket, number> = {
  credential: 35,
  financial: 25,
  identity: 15,
  psychological: 20,
};

export function levelFromScore(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "medium";
  return "low";
}

export function inferScamCategory(signals: Signal[]): string {
  const ids = new Set(signals.map((s) => s.id));
  if (ids.has("digital_arrest")) return "Digital Arrest / Legal Extortion";
  if (ids.has("upi_collect_refund")) return "UPI Collect / Refund Scam";
  if (ids.has("remote_access_app")) return "Remote-Access Device Takeover";
  if (ids.has("utility_disconnect")) return "Utility Disconnection Scam";
  if (ids.has("kyc_block") || ids.has("hinglish_scam_pressure")) {
    return "KYC / Account Block Phishing";
  }
  if (ids.has("parcel_customs")) return "Parcel / Customs / e-Challan Scam";
  if (ids.has("job_investment")) return "Job / Investment Fraud";
  if (ids.has("prize_lottery")) return "Prize / Cashback Lure";
  if (ids.has("credential_request")) return "Credential / OTP Harvesting";
  if (signals.some((s) => s.source === "url")) return "Suspicious Link / Phishing";
  return "General / Unclassified";
}

export function computeEvidenceCoverage(
  signals: Signal[],
  urlFindings: UrlFinding[],
  aiStatus: "ok" | "fallback" | "skipped"
): EvidenceCoverage {
  const count = signals.length + urlFindings.filter((u) => u.points > 0).length;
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
  const urlPoints = Math.min(
    25,
    urlFindings.reduce((sum, u) => sum + u.points, 0)
  );

  const bucketSums: Record<ScoreBucket, number> = {
    credential: 0,
    financial: 0,
    identity: 0,
    psychological: 0,
  };

  for (const hit of ruleHits) {
    const bucket = RULE_BUCKET_BY_ID[hit.id] ?? "identity";
    bucketSums[bucket] += hit.points;
  }

  const cappedRulePoints =
    Math.min(BUCKET_CAPS.credential, bucketSums.credential) +
    Math.min(BUCKET_CAPS.financial, bucketSums.financial) +
    Math.min(BUCKET_CAPS.identity, bucketSums.identity) +
    Math.min(BUCKET_CAPS.psychological, bucketSums.psychological);

  let raw = Math.min(75, cappedRulePoints + urlPoints);

  const hasCredRequest =
    ruleIds.has("credential_request") ||
    (ruleIds.has("hinglish_scam_pressure") &&
      /\b(?:otp bhejo|otp batao|pin daalo|pin dalo)\b/i.test(rawText));
  const hasRemoteApp =
    ruleIds.has("remote_access_app") || entities.remoteApps.length > 0;
  const hasDigitalArrestWithPay =
    ruleIds.has("digital_arrest") &&
    (entities.amounts.length > 0 ||
      entities.upiIds.length > 0 ||
      ruleIds.has("upi_collect_refund"));
  const hasUpiCollect = ruleIds.has("upi_collect_refund");
  const hasPayAndSecrecy =
    ruleIds.has("secrecy_isolation") &&
    (entities.amounts.length > 0 ||
      entities.upiIds.length > 0 ||
      ruleIds.has("upi_collect_refund"));

  const criticalOverride =
    hasCredRequest ||
    hasRemoteApp ||
    hasDigitalArrestWithPay ||
    hasUpiCollect ||
    hasPayAndSecrecy;

  // Benign-context dampeners: genuine OTP SMS or genuine bank debit/credit alert
  const isBenignOtp =
    entities.otpCodes.length > 0 &&
    urlFindings.length === 0 &&
    !hasCredRequest &&
    !hasRemoteApp &&
    !hasUpiCollect &&
    !ruleIds.has("kyc_block") &&
    !ruleIds.has("digital_arrest");

  const isBenignBankAlert =
    /\b(?:debited|credited)\b[^.\n]{0,40}\b(?:a\/c|acct|account)\s*(?:xx|\*+)?\d{3,4}\b/i.test(
      rawText
    ) &&
    urlFindings.length === 0 &&
    !hasCredRequest &&
    !hasRemoteApp &&
    !hasUpiCollect &&
    !ruleIds.has("kyc_block");

  if ((isBenignOtp || isBenignBankAlert) && !criticalOverride) {
    raw = Math.min(raw, 18);
  }

  const deterministicScore = criticalOverride ? Math.max(75, raw) : raw;

  return {
    deterministicScore,
    level: levelFromScore(deterministicScore),
    criticalOverride,
  };
}

export function combineScore(
  deterministicScore: number,
  aiScore: number,
  criticalOverride: boolean
): { totalScore: number; level: RiskLevel } {
  const clampedAi = Math.max(0, Math.min(25, Math.round(aiScore)));
  const combined = Math.min(100, deterministicScore + clampedAi);
  const totalScore = criticalOverride ? Math.max(75, combined) : combined;
  return {
    totalScore,
    level: levelFromScore(totalScore),
  };
}

import type { RiskLevel, Signal, UrlFinding } from "../../shared/types";
import type { ExtractedEntities } from "./extract";

export interface ScoreResult {
  deterministicScore: number;
  level: RiskLevel;
  criticalOverride: boolean;
}

export function levelFromScore(score: number): RiskLevel {
  if (score >= 75) return "critical";
  if (score >= 50) return "high";
  if (score >= 25) return "medium";
  return "low";
}

export function computeScore(
  entities: ExtractedEntities,
  urlFindings: UrlFinding[],
  ruleHits: Signal[]
): ScoreResult {
  const ruleIds = new Set(ruleHits.map((s) => s.id));
  const urlPoints = Math.min(
    40,
    urlFindings.reduce((sum, u) => sum + u.points, 0)
  );
  const rulePoints = ruleHits.reduce((sum, r) => sum + r.points, 0);

  let raw = Math.min(75, rulePoints + urlPoints);

  // Critical overrides force floor >= 75
  const hasCredRequest = ruleIds.has("credential_request");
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

  // Benign-context dampener: official-looking transactional OTP with NO link and NO request
  const isBenignOtp =
    entities.otpCodes.length > 0 &&
    urlFindings.length === 0 &&
    !hasCredRequest &&
    !hasRemoteApp &&
    !hasUpiCollect &&
    !ruleIds.has("kyc_block") &&
    !ruleIds.has("digital_arrest");

  if (isBenignOtp && !criticalOverride) {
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

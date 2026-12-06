import type { Signal, TrustChainNode } from "../../shared/types";
import type { ExtractedEntities } from "./extract";

export function buildTrustChain(
  signals: Signal[],
  entities: ExtractedEntities
): TrustChainNode[] {
  const byId = new Map<string, Signal>();
  for (const s of signals) byId.set(s.id, s);

  const identityEv: string[] = [];
  if (byId.has("authority_impersonation")) {
    identityEv.push(byId.get("authority_impersonation")!.evidence);
  }
  if (byId.has("parcel_customs")) {
    identityEv.push(byId.get("parcel_customs")!.evidence);
  }

  const pressureEv: string[] = [];
  for (const id of [
    "urgency_deadline",
    "kyc_block",
    "digital_arrest",
    "secrecy_isolation",
    "prize_lottery",
    "job_investment",
  ]) {
    if (byId.has(id)) pressureEv.push(byId.get(id)!.evidence);
  }

  const actionEv: string[] = [];
  for (const id of [
    "credential_request",
    "upi_collect_refund",
    "remote_access_app",
    "generic_greeting_link",
  ]) {
    if (byId.has(id)) actionEv.push(byId.get(id)!.evidence);
  }
  for (const u of entities.urls.slice(0, 2)) actionEv.push(u);
  for (const app of entities.remoteApps.slice(0, 2)) actionEv.push(app);

  const objectiveEv: string[] = [];
  if (byId.has("credential_request")) {
    objectiveEv.push(byId.get("credential_request")!.evidence);
  }
  if (byId.has("upi_collect_refund")) {
    objectiveEv.push(byId.get("upi_collect_refund")!.evidence);
  }
  if (byId.has("remote_access_app")) {
    objectiveEv.push(byId.get("remote_access_app")!.evidence);
  }
  for (const amt of entities.amounts.slice(0, 2)) objectiveEv.push(amt);
  for (const upi of entities.upiIds.slice(0, 2)) objectiveEv.push(upi);

  const unique = (arr: string[]) => Array.from(new Set(arr));

  return [
    {
      index: 1,
      key: "claimedIdentity",
      title: "Claimed Identity",
      summary:
        identityEv.length > 0
          ? "Poses as a trusted bank, courier, or government authority."
          : "No clear signal",
      evidence: unique(identityEv),
    },
    {
      index: 2,
      key: "psychologicalPressure",
      title: "Psychological Pressure",
      summary:
        pressureEv.length > 0
          ? "Uses urgency, fear of loss, legal threat, or lure to bypass scrutiny."
          : "No clear signal",
      evidence: unique(pressureEv),
    },
    {
      index: 3,
      key: "requestedAction",
      title: "Requested Action",
      summary:
        actionEv.length > 0
          ? "Directs victim to click a link, share OTP/PIN, install an app, or approve UPI."
          : "No clear signal",
      evidence: unique(actionEv),
    },
    {
      index: 4,
      key: "attackObjective",
      title: "Attack Objective",
      summary:
        objectiveEv.length > 0
          ? "Aims for fund theft, credential capture, or remote device takeover."
          : "No clear signal",
      evidence: unique(objectiveEv),
    },
  ];
}

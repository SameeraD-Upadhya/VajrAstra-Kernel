import type { Signal, TrustChainNode } from "../../shared/types.js";
import type { ExtractedEntities } from "./extract.js";

export function buildTrustChain(
  signals: Signal[],
  entities: ExtractedEntities
): TrustChainNode[] {
  const byId = new Map<string, Signal>();
  for (const s of signals) byId.set(s.id, s);

  const identityEv: string[] = [];
  for (const id of [
    "authority_impersonation",
    "parcel_customs",
    "utility_disconnect",
    "fake_customer_care",
    "upi_collect_refund",
    "job_investment",
    "generic_greeting_link",
  ]) {
    if (byId.has(id)) {
      identityEv.push(byId.get(id)!.evidence);
    }
  }
  for (const upi of entities.upiIds.slice(0, 2)) {
    identityEv.push(upi);
  }
  for (const email of entities.emails.slice(0, 2)) {
    identityEv.push(email);
  }

  const pressureEv: string[] = [];
  for (const id of [
    "urgency_deadline",
    "kyc_block",
    "digital_arrest",
    "secrecy_isolation",
    "prize_lottery",
    "utility_disconnect",
    "hinglish_scam_pressure",
    "advance_fee",
  ]) {
    if (byId.has(id)) pressureEv.push(byId.get(id)!.evidence);
  }

  const actionEv: string[] = [];
  for (const id of [
    "credential_request",
    "upi_collect_refund",
    "remote_access_app",
    "fake_customer_care",
    "advance_fee",
    "generic_greeting_link",
  ]) {
    if (byId.has(id)) actionEv.push(byId.get(id)!.evidence);
  }
  for (const u of entities.urls.slice(0, 2)) actionEv.push(u);
  for (const app of entities.remoteApps.slice(0, 2)) actionEv.push(app);

  const objectiveEv: string[] = [];
  for (const id of [
    "credential_request",
    "upi_collect_refund",
    "remote_access_app",
    "advance_fee",
  ]) {
    if (byId.has(id)) objectiveEv.push(byId.get(id)!.evidence);
  }
  for (const amt of entities.amounts.slice(0, 2)) objectiveEv.push(amt);
  for (const upi of entities.upiIds.slice(0, 2)) objectiveEv.push(upi);

  const unique = (arr: string[]) => Array.from(new Set(arr));

  const idList = unique(identityEv);
  const prList = unique(pressureEv);
  const acList = unique(actionEv);
  const obList = unique(objectiveEv);

  return [
    {
      index: 1,
      key: "claimedIdentity",
      title: "Claimed Identity",
      summary:
        idList.length > 0
          ? "Poses as a trusted bank, merchant, utility, recruiter, or government authority."
          : "Not established from submitted text",
      evidence: idList,
      basis: idList.length > 0 ? "observed" : "none",
    },
    {
      index: 2,
      key: "psychologicalPressure",
      title: "Psychological Pressure",
      summary:
        prList.length > 0
          ? "Uses urgency, fear of loss, legal threat, or lure to bypass scrutiny."
          : "Not established from submitted text",
      evidence: prList,
      basis: prList.length > 0 ? "observed" : "none",
    },
    {
      index: 3,
      key: "requestedAction",
      title: "Requested Action",
      summary:
        acList.length > 0
          ? "Directs victim to click a link, share OTP/PIN, install an app, call back, or approve UPI."
          : "Not established from submitted text",
      evidence: acList,
      basis: acList.length > 0 ? "observed" : "none",
    },
    {
      index: 4,
      key: "attackObjective",
      title: "Attack Objective",
      summary:
        obList.length > 0
          ? "Aims for fund theft, credential capture, or remote device takeover."
          : "Not established from submitted text",
      evidence: obList,
      basis: obList.length > 0 ? "inferred" : "none",
    },
  ];
}

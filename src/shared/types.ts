export type ActionState =
  | "received"
  | "opened_link"
  | "shared_personal_info"
  | "shared_id_docs"
  | "suspicious_call"
  | "downloaded_file"
  | "granted_permissions"
  | "shared_creds"
  | "approved_upi"
  | "transferred_money";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export type EvidenceCoverage = "high" | "medium" | "limited";

export interface Signal {
  id: string;
  category: string;
  label: string;
  points: number;
  evidence: string;
  source: "rule" | "url" | "ai";
}

export interface UrlFinding {
  raw: string;
  hostname: string;
  registrableDomain: string | null;
  officialDomain: boolean;
  flags: string[];
  flagWeights?: { flag: string; weight: number }[];
  points: number;
}

export interface TrustChainNode {
  index: 1 | 2 | 3 | 4;
  key:
    | "claimedIdentity"
    | "psychologicalPressure"
    | "requestedAction"
    | "attackObjective";
  title: string;
  summary: string;
  evidence: string[];
  basis: "observed" | "inferred" | "none";
}

export interface PlaybookStep {
  title: string;
  detail: string;
  urgent?: boolean;
}

export interface Playbook {
  state: ActionState;
  headline: string;
  exposureLevel: "preventive" | "exposure" | "compromise";
  doNotDo: string[];
  evidenceToPreserve: string[];
  steps: PlaybookStep[];
  helplines: { label: string; value: string }[];
}

export interface ExtractedSummary {
  urls: number;
  phones: number;
  emails: number;
  upiIds: number;
  amounts: number;
  otpCodes: number;
  remoteApps: number;
}

export interface AnalysisResult {
  deterministicScore: number;
  aiScore: number;
  totalScore: number;
  level: RiskLevel;
  criticalOverride: boolean;
  evidenceCoverage: EvidenceCoverage;
  scamCategory: string;
  actionState: ActionState;
  detectedLanguage: string;
  contradictoryEvidence: string[];
  uncertaintyNotes: string[];
  playbook: Playbook;
  signals: Signal[];
  urls: UrlFinding[];
  trustChain: TrustChainNode[];
  explanation: string;
  aiStatus: "ok" | "fallback" | "skipped";
  aiQuotes: string[];
  aiReasons: string[];
  redactedInput: string;
  extractedSummary: ExtractedSummary;
  inputProvenance?: "user_submitted" | "synthetic_demo";
  model?: string;
}

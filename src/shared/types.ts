export type ActionState =
  | "received"
  | "opened_link"
  | "downloaded_file"
  | "shared_creds"
  | "transferred_money";

export type RiskLevel = "low" | "medium" | "high" | "critical";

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
  flags: string[];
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
}

export interface PlaybookStep {
  title: string;
  detail: string;
  urgent?: boolean;
}

export interface Playbook {
  state: ActionState;
  headline: string;
  steps: PlaybookStep[];
  helplines: { label: string; value: string }[];
}

export interface AnalysisResult {
  deterministicScore: number;
  aiScore: number;
  totalScore: number;
  level: RiskLevel;
  criticalOverride: boolean;
  signals: Signal[];
  urls: UrlFinding[];
  trustChain: TrustChainNode[];
  explanation: string;
  aiStatus: "ok" | "fallback" | "skipped";
  aiQuotes: string[];
  redactedInput: string;
  model?: string;
}

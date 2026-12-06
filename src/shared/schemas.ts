import { z } from "zod";

export const AnalyzeRequestSchema = z.object({
  text: z.string().trim().min(1).max(5000),
});

export const AiResponseSchema = z.object({
  semanticScore: z.number().int().min(0).max(25),
  explanation: z.string().max(600),
  quotes: z.array(z.string().max(200)).max(5),
  reasons: z.array(z.string()).max(5),
});

export const SignalSchema = z.object({
  id: z.string(),
  category: z.string(),
  label: z.string(),
  points: z.number(),
  evidence: z.string(),
  source: z.enum(["rule", "url", "ai"]),
});

export const UrlFindingSchema = z.object({
  raw: z.string(),
  hostname: z.string(),
  registrableDomain: z.string().nullable(),
  officialDomain: z.boolean(),
  flags: z.array(z.string()),
  points: z.number(),
});

export const TrustChainNodeSchema = z.object({
  index: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  key: z.enum([
    "claimedIdentity",
    "psychologicalPressure",
    "requestedAction",
    "attackObjective",
  ]),
  title: z.string(),
  summary: z.string(),
  evidence: z.array(z.string()),
  basis: z.enum(["observed", "inferred", "none"]),
});

export const ExtractedSummarySchema = z.object({
  urls: z.number().int().nonnegative(),
  phones: z.number().int().nonnegative(),
  emails: z.number().int().nonnegative(),
  upiIds: z.number().int().nonnegative(),
  amounts: z.number().int().nonnegative(),
  otpCodes: z.number().int().nonnegative(),
  remoteApps: z.number().int().nonnegative(),
});

export const AnalysisResultSchema = z.object({
  deterministicScore: z.number(),
  aiScore: z.number().min(0).max(25),
  totalScore: z.number().min(0).max(100),
  level: z.enum(["low", "medium", "high", "critical"]),
  criticalOverride: z.boolean(),
  evidenceCoverage: z.enum(["high", "medium", "limited"]),
  scamCategory: z.string(),
  signals: z.array(SignalSchema),
  urls: z.array(UrlFindingSchema),
  trustChain: z.array(TrustChainNodeSchema),
  explanation: z.string(),
  aiStatus: z.enum(["ok", "fallback", "skipped"]),
  aiQuotes: z.array(z.string()),
  aiReasons: z.array(z.string()),
  redactedInput: z.string(),
  extractedSummary: ExtractedSummarySchema,
  model: z.string().optional(),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type AiResponse = z.infer<typeof AiResponseSchema>;
export type AnalysisResultParsed = z.infer<typeof AnalysisResultSchema>;

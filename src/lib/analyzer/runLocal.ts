import type { ActionState, AnalysisResult } from "../../shared/types.js";
import { runDeterministicPipeline } from "./pipeline.js";

export function runDeterministicAnalysis(
  text: string,
  actionState: ActionState = "received"
): AnalysisResult {
  return runDeterministicPipeline(text, actionState);
}

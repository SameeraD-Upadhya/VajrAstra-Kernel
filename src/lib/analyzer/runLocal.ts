import type { ActionState, AnalysisResult } from "../../shared/types";
import { runDeterministicPipeline } from "./pipeline";

export function runDeterministicAnalysis(
  text: string,
  actionState: ActionState = "received"
): AnalysisResult {
  return runDeterministicPipeline(text, actionState);
}

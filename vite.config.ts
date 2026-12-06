import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readFileSync } from "fs";
import { AnalyzeRequestSchema } from "./src/shared/schemas";
import { runDeterministicPipeline } from "./src/lib/analyzer/pipeline";
import { combineScore, computeEvidenceCoverage } from "./src/lib/analyzer/score";
import { explainWithGemini } from "./src/lib/ai/explain";

function loadLocalEnv() {
  if (!existsSync(".env.local")) return;
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2].trim();
    }
  }
}

function localApiPlugin(): Plugin {
  return {
    name: "vajrastra-local-api",
    configureServer(server) {
      loadLocalEnv();
      server.middlewares.use("/api/analyze", (req, res, next) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }
        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
        });
        req.on("end", async () => {
          try {
            const parsed = AnalyzeRequestSchema.safeParse(JSON.parse(body || "{}"));
            if (!parsed.success) {
              res.statusCode = 400;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Invalid request payload" }));
              return;
            }
            const base = runDeterministicPipeline(
              parsed.data.text,
              parsed.data.actionState
            );

            let aiScore = 0;
            let aiStatus: "ok" | "fallback" | "skipped" = "skipped";
            let aiQuotes: string[] = [];
            let aiReasons: string[] = [];
            let explanation = base.explanation;

            if (process.env.GEMINI_API_KEY) {
              const controller = new AbortController();
              const timer = setTimeout(() => controller.abort(), 6000);
              try {
                const aiRes = await explainWithGemini(
                  base.redactedInput,
                  base.signals.map((s) => `${s.category}: ${s.label}`),
                  controller.signal,
                  base.actionState,
                  base.detectedLanguage
                );
                if (aiRes) {
                  aiScore = aiRes.semanticScore;
                  aiStatus = "ok";
                  aiQuotes = aiRes.quotes;
                  aiReasons = aiRes.reasons;
                  if (aiRes.explanation) explanation = aiRes.explanation;
                } else {
                  aiStatus = "fallback";
                }
              } catch {
                aiStatus = "fallback";
              } finally {
                clearTimeout(timer);
              }
            }

            const { totalScore, level } = combineScore(
              base.deterministicScore,
              aiScore,
              base.criticalOverride
            );

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.setHeader("Cache-Control", "no-store");
            res.end(
              JSON.stringify({
                ...base,
                aiScore,
                totalScore,
                level,
                explanation,
                aiStatus,
                aiQuotes,
                aiReasons,
                evidenceCoverage: computeEvidenceCoverage(
                  base.signals,
                  base.urls,
                  aiStatus
                ),
              })
            );
          } catch {
            next();
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
});

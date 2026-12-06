import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { AnalyzeRequestSchema } from "./src/shared/schemas";
import { runDeterministicPipeline } from "./src/lib/analyzer/pipeline";

function localApiPlugin(): Plugin {
  return {
    name: "vajrastra-local-api",
    configureServer(server) {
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
        req.on("end", () => {
          try {
            const parsed = AnalyzeRequestSchema.safeParse(JSON.parse(body || "{}"));
            if (!parsed.success) {
              res.statusCode = 400;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Invalid request payload" }));
              return;
            }
            const result = runDeterministicPipeline(
              parsed.data.text,
              parsed.data.actionState
            );
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.setHeader("Cache-Control", "no-store");
            res.end(JSON.stringify(result));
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

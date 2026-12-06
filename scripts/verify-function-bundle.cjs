#!/usr/bin/env node
/**
 * scripts/verify-function-bundle.cjs
 *
 * Proves the Vercel serverless function actually LOADS and RUNS after Vercel's own
 * Node builder (@vercel/node) compiles it. Catches ERR_MODULE_NOT_FOUND caused by
 * extensionless relative imports under "type": "module".
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const cp = require("child_process");

const root = process.cwd();
const entry = "api/analyze.ts";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vbundle-"));
const proj = path.join(tmp, "proj");
const out = path.join(tmp, "out");

fs.cpSync(root, proj, {
  recursive: true,
  filter: (src) => !/^(\.git|dist)([\\/]|$)/.test(path.relative(root, src)),
});

const req = require("module").createRequire(path.join(proj, "package.json"));
const { build } = req("@vercel/node");
const bu = req("@vercel/build-utils");

(async () => {
  const files = await bu.glob("**", {
    cwd: proj,
    ignore: ["node_modules/**", "dist/**", ".git/**"],
  });
  const res = await build({
    files,
    entrypoint: entry,
    workPath: proj,
    repoRootPath: proj,
    config: { zeroConfig: true },
    meta: { skipDownload: true, isDev: false },
  });
  const lambda = res.output;
  for (const [p, f] of Object.entries(lambda.files)) {
    const dest = path.join(out, p);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (f.type === "FileBlob") fs.writeFileSync(dest, f.data);
    else if (f.type === "FileFsRef" && !(f.mode && (f.mode & 0o170000) === 0o120000))
      fs.copyFileSync(f.fsPath, dest);
  }
  const handlerFile = path.join(out, lambda.handler);
  console.log(`built: handler=${lambda.handler} runtime=${lambda.runtime}`);

  const code = `
    const m = await import(${JSON.stringify("file://" + handlerFile)});
    const o = { status: 0, json: null };
    const r = { setHeader(){}, status(c){ o.status = c; return r; }, json(j){ o.json = j; return r; } };
    await m.default({ method: "POST", body: { text: "Share your OTP 123456 now to unblock your KYC" } }, r);
    console.log(JSON.stringify({ status: o.status, totalScore: o.json && o.json.totalScore }));
    process.exit(o.status === 200 && typeof (o.json && o.json.totalScore) === "number" ? 0 : 1);
  `;
  const run = cp.spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    encoding: "utf8",
    env: { ...process.env, GEMINI_API_KEY: "" },
  });
  if (run.status === 0) {
    console.log("PASS: function loads and returns 200 ->", run.stdout.trim());
  } else {
    console.error("FAIL: function would crash on Vercel.\n" + (run.stderr || run.stdout).split("\n").slice(0, 6).join("\n"));
    process.exitCode = 1;
  }
})()
  .catch((e) => {
    console.error("BUILDER ERROR:", (e && e.stack) || e);
    process.exitCode = 1;
  })
  .finally(() => fs.rmSync(tmp, { recursive: true, force: true }));

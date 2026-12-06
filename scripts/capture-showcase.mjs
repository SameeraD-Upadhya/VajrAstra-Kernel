#!/usr/bin/env node
import { chromium } from "playwright";
import { spawn } from "child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "fs";
import { join } from "path";

const ROOT = process.cwd();
const OUT = join(ROOT, "showcase");
const RAW_DD = join(OUT, "01_raw", "desktop_dark");
const RAW_DL = join(OUT, "01_raw", "desktop_light");
const RAW_MD = join(OUT, "01_raw", "mobile_dark");
const SL_4X5 = join(OUT, "02_linkedin_slides", "4x5_1080x1350");
const SL_191 = join(OUT, "02_linkedin_slides", "1.91x1_1200x627");
const SL_SQ = join(OUT, "02_linkedin_slides", "square_1080x1080");
const CAROUSEL_DIR = join(OUT, "03_carousel");
const COPY_DIR = join(OUT, "04_copy");

for (const d of [RAW_DD, RAW_DL, RAW_MD, SL_4X5, SL_191, SL_SQ, CAROUSEL_DIR, COPY_DIR]) {
  mkdirSync(d, { recursive: true });
}

const INJECT_CSS = `
  .va-cursor-dot, .va-cursor-ring { display: none !important; }
  ::-webkit-scrollbar { display: none !important; }
  * { scrollbar-width: none !important; }
`;

function startPreviewServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn("npx", ["vite", "preview", "--port", "4173", "--strictPort"], {
      cwd: ROOT,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const timer = setTimeout(() => reject(new Error("Preview server timeout")), 15000);
    proc.stdout.on("data", (d) => {
      if (d.toString().includes("4173")) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on("data", (d) => {
      if (d.toString().includes("4173")) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
  });
}

function pngDimensions(filePath) {
  const buf = readFileSync(filePath);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  return { w, h };
}

const manifest = [];
const tableRows = [];

async function snap(page, order, slug, title, route, theme, viewportLabel, dir, altText) {
  const fileName = `${String(order).padStart(2, "0")}_${slug}.png`;
  const fullPath = join(dir, fileName);
  await page.addStyleTag({ content: INJECT_CSS });
  await page.waitForTimeout(900);
  await page.screenshot({ path: fullPath, fullPage: false });
  const { w, h } = pngDimensions(fullPath);
  const sizeKb = (statSync(fullPath).size / 1024).toFixed(1) + "KB";
  const rel = fullPath.replace(ROOT + "\\", "").replace(/\\/g, "/");
  manifest.push({ order, slug, title, route, theme, viewport: viewportLabel, file: rel, width: w, height: h, altText });
  tableRows.push({ order, file: rel, size: sizeKb, WxH: `${w}x${h}`, status: w > 0 && h > 0 ? "PASS" : "FAIL" });
  return fullPath;
}

const BASE_URL = process.env.SHOWCASE_URL || "http://localhost:4173";
let previewProc = null;
if (!process.env.SHOWCASE_URL) {
  previewProc = await startPreviewServer();
}

const browser = await chromium.launch();

try {
  // 1. Desktop Dark (1440x900 @2x)
  const ctxDark = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
  });
  const page = await ctxDark.newPage();

  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await snap(page, 1, "home-hero", "Home Hero", "/", "dark", "1440x900", RAW_DD, "VajrAstra Kernel home hero with logo, tagline, and Broken Trust Chain preview.");

  await page.locator("#getting-started").scrollIntoViewIfNeeded();
  await snap(page, 2, "getting-started", "Getting Started", "/#getting-started", "dark", "1440x900", RAW_DD, "4-step Getting Started guide and quick safety rules.");

  await page.goto(`${BASE_URL}/analyzer`, { waitUntil: "networkidle" });
  await snap(page, 3, "analyzer-empty", "Analyzer Standby", "/analyzer", "dark", "1440x900", RAW_DD, "VajrAstra Kernel analyzer in standby state.");

  await page.getByRole("button", { name: "UPI Collect Refund" }).click();
  await snap(page, 4, "preset-selected", "Preset Selected", "/analyzer", "dark", "1440x900", RAW_DD, "UPI Collect Refund synthetic preset loaded in the analyzer.");

  // Shot 05: analyzing-scan with 800ms route delay
  await page.route("**/api/analyze", async (route) => {
    await new Promise((r) => setTimeout(r, 800));
    await route.continue();
  });
  await page.getByRole("button", { name: "Analyze", exact: true }).click();
  await page.waitForTimeout(250);
  await snap(page, 5, "analyzing-scan", "Real-Stage Scan Progress", "/analyzer", "dark", "1440x900", RAW_DD, "Real-stage deterministic and AI scan progress bar.");
  await page.unroute("**/api/analyze");
  await page.waitForSelector("text=CRITICAL", { timeout: 10000 });

  await snap(page, 6, "risk-verdict-critical", "Critical Risk Verdict", "/analyzer", "dark", "1440x900", RAW_DD, "Critical risk verdict banner with score and scam category.");

  await page.locator("text=Claimed Identity").first().scrollIntoViewIfNeeded();
  await snap(page, 7, "trust-chain", "4-Step Broken Trust Chain", "/analyzer", "dark", "1440x900", RAW_DD, "4-step Broken Trust Chain showing Claimed Identity, Pressure, Action, and Objective.");

  await page.locator("text=Rule Signals").first().scrollIntoViewIfNeeded();
  await snap(page, 8, "evidence-cards", "Evidence Cards", "/analyzer", "dark", "1440x900", RAW_DD, "Evidence cards with verbatim rule signals and score breakdown.");

  await page.locator("text=What to do now").first().scrollIntoViewIfNeeded();
  await snap(page, 9, "playbook-default", "Action Playbook (Received)", "/analyzer", "dark", "1440x900", RAW_DD, "Action Playbook for Received state.");

  await page.getByRole("radio", { name: "Sent Money" }).click();
  await page.locator("text=ACT NOW").first().scrollIntoViewIfNeeded();
  await snap(page, 10, "playbook-urgent-sent-money", "Urgent Playbook (Sent Money)", "/analyzer", "dark", "1440x900", RAW_DD, "Urgent Sent Money playbook with 1930 helpline and cybercrime.gov.in.");

  await page.getByRole("button", { name: "Generate Incident Brief" }).click();
  await page.waitForSelector("[role='dialog']");
  await snap(page, 11, "incident-brief", "PII-Redacted Incident Brief", "/analyzer", "dark", "1440x900", RAW_DD, "PII-redacted Incident Brief modal with Copy, Download, and Print.");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Legit Bank OTP" }).click();
  await page.getByRole("button", { name: "Analyze", exact: true }).click();
  await page.waitForTimeout(700);
  await snap(page, 12, "benign-legit-otp", "Benign Legit Bank OTP", "/analyzer", "dark", "1440x900", RAW_DD, "Legitimate Bank OTP scoring LOW risk.");

  await page.getByRole("button", { name: "Prompt Injection + OTP" }).click();
  await page.getByRole("button", { name: "Analyze", exact: true }).click();
  await page.waitForTimeout(700);
  await snap(page, 13, "prompt-injection-handled", "Prompt Injection Handled", "/analyzer", "dark", "1440x900", RAW_DD, "Prompt injection attempt still flagged as CRITICAL.");

  await page.goto(`${BASE_URL}/guide`, { waitUntil: "networkidle" });
  await snap(page, 14, "threat-guide-overview", "Threat Guide Overview", "/guide", "dark", "1440x900", RAW_DD, "Threat Guide with 8 Indian scam activity profiles.");

  await page.getByRole("button", { name: /Calls & Digital Arrest/i }).click();
  await snap(page, 15, "threat-guide-detail", "Threat Guide Detail", "/guide", "dark", "1440x900", RAW_DD, "Calls & Digital Arrest red flags vs genuine signals.");

  await page.goto(`${BASE_URL}/about`, { waitUntil: "networkidle" });
  await snap(page, 16, "about-privacy", "About, Privacy & Helplines", "/about", "dark", "1440x900", RAW_DD, "About page with stateless privacy, disclaimers, and official helplines.");

  await page.goto(`${BASE_URL}/analyzer`, { waitUntil: "networkidle" });
  await ctxDark.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await page.waitForTimeout(500);
  await snap(page, 17, "offline-fallback", "Offline Local Kernel", "/offline", "dark", "1440x900", RAW_DD, "Offline mode with local deterministic scanner and 1930 dialer.");
  await ctxDark.setOffline(false);
  await ctxDark.close();

  // 2. Desktop Light (1440x900 @2x)
  const ctxLight = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: "light",
  });
  const pLight = await ctxLight.newPage();
  await pLight.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await pLight.getByRole("button", { name: /Switch to light theme/i }).click();
  await snap(pLight, 18, "home-hero-light", "Home Hero (Light)", "/", "light", "1440x900", RAW_DL, "VajrAstra Kernel home hero in light theme.");

  await pLight.goto(`${BASE_URL}/analyzer`, { waitUntil: "networkidle" });
  await pLight.getByRole("button", { name: "UPI Collect Refund" }).click();
  await pLight.getByRole("button", { name: "Analyze", exact: true }).click();
  await pLight.waitForTimeout(700);
  await snap(pLight, 19, "risk-verdict-light", "Risk Verdict (Light)", "/analyzer", "light", "1440x900", RAW_DL, "Critical risk verdict in light theme.");

  await pLight.locator("text=Claimed Identity").first().scrollIntoViewIfNeeded();
  await snap(pLight, 20, "trust-chain-light", "Trust Chain (Light)", "/analyzer", "light", "1440x900", RAW_DL, "4-step Broken Trust Chain in light theme.");

  await pLight.getByRole("radio", { name: "Sent Money" }).click();
  await pLight.locator("text=ACT NOW").first().scrollIntoViewIfNeeded();
  await snap(pLight, 21, "playbook-urgent-light", "Urgent Playbook (Light)", "/analyzer", "light", "1440x900", RAW_DL, "Urgent Sent Money playbook in light theme.");
  await ctxLight.close();

  // 3. Mobile Dark (390x844 @2x)
  const ctxMob = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
  });
  const pMob = await ctxMob.newPage();
  await pMob.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await snap(pMob, 22, "mobile-home", "Mobile Home", "/", "dark", "390x844", RAW_MD, "Mobile 390x844 home hero.");

  await pMob.goto(`${BASE_URL}/analyzer`, { waitUntil: "networkidle" });
  await pMob.getByRole("button", { name: "UPI Collect Refund" }).click();
  await pMob.getByRole("button", { name: "Analyze", exact: true }).click();
  await pMob.waitForTimeout(700);
  await pMob.locator("text=CRITICAL").first().scrollIntoViewIfNeeded();
  await snap(pMob, 23, "mobile-analyzer-result", "Mobile Analyzer Result", "/analyzer", "dark", "390x844", RAW_MD, "Mobile 390x844 critical risk verdict.");

  await pMob.getByRole("radio", { name: "Sent Money" }).click();
  await pMob.locator("text=ACT NOW").first().scrollIntoViewIfNeeded();
  await snap(pMob, 24, "mobile-playbook", "Mobile Urgent Playbook", "/analyzer", "dark", "390x844", RAW_MD, "Mobile 390x844 urgent Sent Money playbook.");
  await ctxMob.close();

  // 4. Generate 12 LinkedIn 4x5 slides (1080x1350)
  const logoFullB64 = readFileSync(join(ROOT, "public", "logo-full-768.png")).toString("base64");
  const logoMarkB64 = readFileSync(join(ROOT, "public", "logo-mark-64.png")).toString("base64");
  const rawB64 = (name) => readFileSync(join(RAW_DD, name)).toString("base64");

  const SLIDES = [
    { n: "01", slug: "hook-cover", title: "Scammers don't hack phones. They hack trust.", sub: "Meet VajrAstra Kernel — an AI Scam Shield for India", img: null, cover: true },
    { n: "02", slug: "the-problem", title: "Why 'this looks risky' isn't enough.", sub: "Users need to know why it's a trap and what to do next", img: "14_threat-guide-overview.png" },
    { n: "03", slug: "home-overview", title: "Zero-install, instant scam triage.", sub: "4-step Getting Started workflow built for Indian threats", img: "01_home-hero.png" },
    { n: "04", slug: "analyzer-preset", title: "Paste any SMS, URL, or call script.", sub: "16+ deterministic Indian rules + tldts URL forensics", img: "04_preset-selected.png" },
    { n: "05", slug: "risk-verdict", title: "Continuous Noisy-OR risk scoring.", sub: "Deterministic 0-100 floor + bounded +15 AI refinement", img: "06_risk-verdict-critical.png" },
    { n: "06", slug: "trust-chain", title: "The 4-Step Broken Trust Chain.", sub: "Identity -> Pressure -> Action -> Objective (OBSERVED vs INFERRED)", img: "07_trust-chain.png" },
    { n: "07", slug: "evidence-cards", title: "Every point backed by verbatim evidence.", sub: "Rule signals, lexical URL flags, and mitigating evidence", img: "08_evidence-cards.png" },
    { n: "08", slug: "action-playbook", title: "10-State Victim Response Playbook.", sub: "Instant containment with 1930 & cybercrime.gov.in", img: "10_playbook-urgent-sent-money.png" },
    { n: "09", slug: "incident-brief", title: "One-click PII-redacted Incident Brief.", sub: "Masks phones, UPI, PAN, OTPs and defangs URLs", img: "11_incident-brief.png" },
    { n: "10", slug: "benign-and-injection", title: "Zero false alarms. Injection-resistant.", sub: "Legit OTPs stay LOW; prompt injections stay CRITICAL", img: "13_prompt-injection-handled.png" },
    { n: "11", slug: "privacy-offline", title: "Stateless, Zero-SSRF, Offline-Ready.", sub: "URLs never fetched server-side; works even without internet", img: "17_offline-fallback.png" },
    { n: "12", slug: "cta-closing", title: "Strike the scam before it strikes you.", sub: "Built with React, Vite, TypeScript, Tailwind, Gemini & Vercel", img: null, cta: true },
  ];

  const slideCtx = await browser.newContext({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const sp = await slideCtx.newPage();
  const slideHtmls = [];

  for (const s of SLIDES) {
    const html = `<!doctype html><html><head><style>
      *{box-sizing:border-box;margin:0;padding:0;font-family:Inter,system-ui,sans-serif;}
      body{width:1080px;height:1350px;background:#000814;color:#ffffff;padding:64px;display:flex;flex-direction:column;justify-content:space-between;background-image:linear-gradient(to right,#00356633 1px,transparent 1px),linear-gradient(to bottom,#00356633 1px,transparent 1px);background-size:36px 36px;}
      .top{display:flex;justify-content:space-between;align-items:center;}
      .brand{display:flex;align-items:center;gap:14px;font-size:28px;font-weight:700;}
      .step{font-family:"JetBrains Mono",monospace;font-size:32px;color:#ffc300;font-weight:700;}
      h1{font-size:58px;line-height:1.12;font-weight:700;margin-top:24px;}
      .sub{font-size:32px;line-height:1.35;color:#e5e5e5;margin-top:16px;}
      .shot{width:100%;height:760px;border-radius:12px;border:1px solid #003566;overflow:hidden;background:#001d3d;display:flex;align-items:center;justify-content:center;}
      .shot img{width:100%;height:100%;object-fit:cover;object-position:top;}
      .hero-box{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:28px;}
      .foot{display:flex;justify-content:space-between;align-items:center;font-family:"JetBrains Mono",monospace;font-size:26px;color:#e5e5e5;border-top:1px solid #003566;padding-top:20px;}
      .accent{color:#ffc300;}
    </style></head><body>
      <div class="top">
        <div class="brand"><img src="data:image/png;base64,${logoMarkB64}" width="40" height="40" style="border-radius:8px"/> VajrAstra <span class="accent">Kernel</span></div>
        <div class="step">${s.n} / 12</div>
      </div>
      ${s.cover || s.cta ? `<div class="hero-box"><img src="data:image/png;base64,${logoFullB64}" width="420"/><h1>${s.title}</h1><p class="sub">${s.sub}</p></div>` : `<div><h1>${s.title}</h1><p class="sub">${s.sub}</p></div><div class="shot"><img src="data:image/png;base64,${rawB64(s.img)}"/></div>`}
      <div class="foot"><span>Detect. Explain. Prevent.</span><span class="accent">vajrastra-kernel.vercel.app</span></div>
    </body></html>`;
    slideHtmls.push(html);
    await sp.setContent(html);
    await sp.screenshot({ path: join(SL_4X5, `${s.n}_${s.slug}.png`) });
  }

  // Carousel PDF (12 pages, 1080x1350)
  const pdfPage = await slideCtx.newPage();
  const combinedHtml = `<!doctype html><html><head><style>@page{size:1080px 1350px;margin:0;}body{margin:0;}.page{width:1080px;height:1350px;page-break-after:always;overflow:hidden;}</style></head><body>${slideHtmls.map((h) => `<div class="page">${h.replace(/<!doctype html><html><head>|<\/head><body>|<\/body><\/html>/g, "")}</div>`).join("")}</body></html>`;
  await pdfPage.setContent(combinedHtml);
  await pdfPage.pdf({
    path: join(CAROUSEL_DIR, "VajrAstra_Kernel_Carousel.pdf"),
    width: "1080px",
    height: "1350px",
    printBackground: true,
  });
  await slideCtx.close();

  // Hero trio 1.91:1 (1200x627) and 1:1 (1080x1080)
  for (const [dir, w, h] of [[SL_191, 1200, 627], [SL_SQ, 1080, 1080]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const p = await c.newPage();
    for (const s of [SLIDES[0], SLIDES[4], SLIDES[5]]) {
      const html = `<!doctype html><html><head><style>
        *{box-sizing:border-box;margin:0;padding:0;font-family:Inter,system-ui,sans-serif;}
        body{width:${w}px;height:${h}px;background:#000814;color:#ffffff;padding:48px;display:flex;flex-direction:column;justify-content:space-between;}
        h1{font-size:${w === 1200 ? 44 : 52}px;line-height:1.12;font-weight:700;}
        .sub{font-size:28px;color:#e5e5e5;margin-top:10px;}
        .shot{flex:1;margin-top:20px;border-radius:12px;border:1px solid #003566;overflow:hidden;}
        .shot img{width:100%;height:100%;object-fit:cover;object-position:top;}
      </style></head><body>
        <div><h1>${s.title}</h1><p class="sub">${s.sub}</p></div>
        ${s.img ? `<div class="shot"><img src="data:image/png;base64,${rawB64(s.img)}"/></div>` : `<div style="margin:auto 0"><img src="data:image/png;base64,${logoFullB64}" width="420"/></div>`}
      </body></html>`;
      await p.setContent(html);
      await p.screenshot({ path: join(dir, `${s.n}_${s.slug}.png`) });
    }
    await c.close();
  }

  // Copy deliverables
  writeFileSync(
    join(COPY_DIR, "post_draft.md"),
    `# LinkedIn Post Draft (Main <= 1300 chars)

Scammers don't hack phones. They hack trust.
Most scam checkers just say "risky" — leaving victims confused about what to do next.

Meet VajrAstra Kernel (AI Scam Shield) for Indian digital payments and messaging threats:
- 4-Step Broken Trust Chain: Claimed Identity -> Psychological Pressure -> Requested Action -> Attack Objective
- 10-State Victim Playbook: Instant containment for UPI, OTPs, APKs, Digital Arrest, and 1930 reporting
- PII-Redacted Incident Brief: Masks phones, UPI IDs, PAN, cards & OTPs and defangs URLs

Built on a 0-100 deterministic Noisy-OR engine (29/29 engine tests, 30/30 independent cases >=25, Precision=1.000) + bounded +15 Gemini semantic refinement, zero-SSRF, stateless, and offline-ready.
Heuristic guidance, not a guarantee.

Stack: React, Vite, TypeScript, Tailwind CSS, Gemini, Vercel.
Try it live: https://vajrastra-kernel.vercel.app
Swipe for the walkthrough.

#CyberSecurity #India #UPI #AISafety #Phishing #DigitalSafety

---

# Short Variant (<= 600 chars)

Scammers don't hack phones. They hack trust.
VajrAstra Kernel decomposes Indian UPI, KYC & digital-arrest scams into a 4-step Broken Trust Chain + 10-state 1930 recovery playbook + PII-redacted Incident Brief.
0-100 deterministic Noisy-OR engine (29/29 PASS) + bounded Gemini AI, zero-SSRF, stateless, offline-ready.
Heuristic guidance, not a guarantee.
https://vajrastra-kernel.vercel.app
#CyberSecurity #India #UPI #AISafety
`,
    "utf8"
  );

  writeFileSync(
    join(COPY_DIR, "alt_text.md"),
    SLIDES.map((s) => `${s.n}. ${s.title} — ${s.sub}`.slice(0, 125)).join("\n") + "\n",
    "utf8"
  );

  writeFileSync(
    join(COPY_DIR, "hashtags.txt"),
    "#CyberSecurity\n#India\n#UPI\n#AISafety\n#Phishing\n#DigitalSafety\n#WebDev\n",
    "utf8"
  );

  writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
  writeFileSync(
    join(OUT, "README.md"),
    `# VajrAstra Kernel Showcase\n\nRegenerate:\n\`\`\`bash\nnpm run build\nnode scripts/capture-showcase.mjs\n\`\`\`\n\nTotal raw shots: ${manifest.length}\n`,
    "utf8"
  );

  console.table(tableRows);
} finally {
  await browser.close();
  if (previewProc) previewProc.kill();
}

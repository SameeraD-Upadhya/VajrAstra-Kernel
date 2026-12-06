import { parse } from "tldts";
import type { UrlFinding } from "../../shared/types.js";

export const BRAND_OFFICIAL_DOMAINS: Record<string, string[]> = {
  sbi: ["sbi.co.in", "onlinesbi.sbi"],
  hdfc: ["hdfcbank.com"],
  icici: ["icicibank.com"],
  axis: ["axisbank.com"],
  kotak: ["kotak.com"],
  paytm: ["paytm.com"],
  phonepe: ["phonepe.com"],
  indiapost: ["indiapost.gov.in"],
  uidai: ["uidai.gov.in"],
  incometax: ["incometax.gov.in", "incometaxindia.gov.in"],
  epfo: ["epfindia.gov.in"],
  parivahan: ["parivahan.gov.in"],
  bescom: ["bescom.karnataka.gov.in"],
  rbi: ["rbi.org.in"],
  npci: ["npci.org.in"],
  amazon: ["amazon.in", "amazon.com"],
  flipkart: ["flipkart.com"],
  irctc: ["irctc.co.in"],
  paypal: ["paypal.com"],
  netflix: ["netflix.com"],
  microsoft: ["microsoft.com", "live.com", "office.com"],
  google: ["google.com", "accounts.google.com"],
  apple: ["apple.com", "icloud.com"],
  usps: ["usps.com"],
  fedex: ["fedex.com"],
  dhl: ["dhl.com"],
  ups: ["ups.com"],
  whatsapp: ["whatsapp.com"],
  instagram: ["instagram.com"],
  facebook: ["facebook.com"],
};

const ABUSED_FREE_HOSTS = new Set([
  "sites.google.com",
  "firebaseapp.com",
  "web.app",
  "pages.dev",
  "netlify.app",
  "vercel.app",
  "blogspot.com",
  "ngrok-free.app",
  "workers.dev",
]);

const PHISHING_PATH_KEYWORDS =
  /\/(?:login|verify|kyc|update-pan|aadhaar|challan|refund|claim|webscr|banking)\b|\.php(?:$|[?#])/i;

function shannonEntropy(s: string): number {
  const counts = new Map<string, number>();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  let ent = 0;
  for (const c of counts.values()) {
    const p = c / s.length;
    ent -= p * Math.log2(p);
  }
  return ent;
}

const OFFICIAL_DOMAINS = new Set([
  "sbi.co.in",
  "onlinesbi.sbi",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "kotak.com",
  "rbi.org.in",
  "npci.org.in",
  "uidai.gov.in",
  "incometax.gov.in",
  "incometaxindia.gov.in",
  "epfindia.gov.in",
  "indiapost.gov.in",
  "cybercrime.gov.in",
  "sancharsaathi.gov.in",
  "parivahan.gov.in",
  "irctc.co.in",
  "amazon.in",
  "flipkart.com",
  "paytm.com",
  "phonepe.com",
  "accounts.google.com",
]);

const OFFICIAL_SUFFIXES = [".gov.in", ".nic.in", ".edu.in"];

const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "rebrand.ly",
  "cutt.ly",
  "shorturl.at",
  "rb.gy",
  "tiny.cc",
  "short.io",
]);

const RISKY_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "live",
  "icu",
  "shop",
  "vip",
  "cfd",
  "sbs",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "buzz",
  "work",
  "loan",
]);

const TARGET_BRANDS = [
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "kotak",
  "paytm",
  "phonepe",
  "gpay",
  "amazon",
  "flipkart",
  "irctc",
  "indiapost",
  "uidai",
  "incometax",
  "epfo",
  "npci",
  "paypal",
  "netflix",
  "microsoft",
  "apple",
  "usps",
  "fedex",
  "dhl",
  "whatsapp",
  "instagram",
  "facebook",
];

const REDIRECT_PARAMS = [
  "redirect",
  "redirect_uri",
  "next",
  "url",
  "target",
  "goto",
  "dest",
];

function isOfficialDomain(registrableDomain: string | null, hostname: string): boolean {
  if (
    OFFICIAL_DOMAINS.has(hostname) ||
    (registrableDomain && OFFICIAL_DOMAINS.has(registrableDomain))
  ) {
    return true;
  }
  return OFFICIAL_SUFFIXES.some(
    (suffix) => hostname.endsWith(suffix) || (registrableDomain?.endsWith(suffix) ?? false)
  );
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

function normalizeHomoglyphs(s: string): string {
  return s
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/rn/g, "m");
}

function isIpHost(host: string): boolean {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || /^\[?[0-9a-f:]+\]?$/i.test(host);
}

export function inspectUrl(raw: string): UrlFinding {
  const normalized = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
  const flags: string[] = [];
  let points = 0;

  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(normalized);
  } catch {
    return {
      raw,
      hostname: raw,
      registrableDomain: null,
      officialDomain: false,
      flags: ["malformed-url"],
      points: 10,
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const tldInfo = parse(hostname);
  const registrableDomain = tldInfo.domain ? tldInfo.domain.toLowerCase() : null;
  const officialDomain = isOfficialDomain(registrableDomain, hostname);
  const subdomain = (tldInfo.subdomain ?? "").toLowerCase();
  const tld = (tldInfo.publicSuffix ?? "").split(".").pop()?.toLowerCase() ?? "";

  if (isIpHost(hostname)) {
    flags.push("ip-address-host");
    points += 15;
  }

  if (hostname.includes("xn--")) {
    flags.push("punycode-homograph");
    points += 12;
  }

  if (parsedUrl.username || parsedUrl.password || raw.includes("@")) {
    flags.push("userinfo-at-trick");
    points += 30;
  }

  if (registrableDomain && SHORTENERS.has(registrableDomain)) {
    flags.push("url-shortener");
    points += 12;
  }

  if (tld && RISKY_TLDS.has(tld)) {
    flags.push(`risky-tld:.${tld}`);
    points += 22;
  }

  const subLabels = subdomain ? subdomain.split(".").filter(Boolean) : [];
  if (subLabels.length > 3) {
    flags.push("excessive-subdomains");
    points += 6;
  }

  const regLabel = (tldInfo.domainWithoutSuffix ?? "").toLowerCase();
  const normalizedReg = normalizeHomoglyphs(regLabel);
  const pathAndQuery = `${parsedUrl.pathname}${parsedUrl.search}`.toLowerCase();

  if (!officialDomain) {
    if (PHISHING_PATH_KEYWORDS.test(pathAndQuery)) {
      flags.push("phishing-path-keyword");
      points += 14;
    }

    for (const brand of TARGET_BRANDS) {
      if (pathAndQuery.includes(brand)) {
        flags.push(`brand-in-path:${brand}`);
        points += 12;
        break;
      }
    }

    if (
      (registrableDomain && ABUSED_FREE_HOSTS.has(registrableDomain)) ||
      hostname === "sites.google.com"
    ) {
      const combined = `${subdomain} ${pathAndQuery}`;
      const hasLure =
        TARGET_BRANDS.some((b) => combined.includes(b)) ||
        /\b(?:kyc|bank|login|verify|refund)\b/i.test(combined);
      if (hasLure) {
        flags.push("abused-free-host");
        points += 15;
      }
    }

    if (regLabel.length >= 10 && shannonEntropy(regLabel) > 3.7) {
      flags.push("high-entropy-domain");
      points += 10;
    }
    for (const brand of TARGET_BRANDS) {
      if (subdomain && subdomain.includes(brand) && !regLabel.includes(brand)) {
        flags.push(`brand-in-subdomain:${brand}`);
        points += 14;
        break;
      }
    }

    if (regLabel) {
      for (const brand of TARGET_BRANDS) {
        if (regLabel === brand) break;
        const maxDist = brand.length <= 4 ? 1 : 2;
        const isLookalike =
          (regLabel.includes(brand) && regLabel.length > brand.length) ||
          (normalizedReg !== regLabel && normalizedReg.includes(brand)) ||
          (brand.length >= 4 &&
            Math.abs(regLabel.length - brand.length) <= maxDist &&
            levenshtein(regLabel, brand) <= maxDist);

        if (isLookalike) {
          flags.push(`brand-lookalike:${brand}`);
          points += 14;
          break;
        }
      }
    }
  }

  for (const param of REDIRECT_PARAMS) {
    const val = parsedUrl.searchParams.get(param);
    if (val && /^https?:\/\//i.test(val)) {
      flags.push(`open-redirect:${param}`);
      points += 10;
      break;
    }
  }

  if (/^http:\/\//i.test(raw)) {
    flags.push("http-no-tls");
    points += 5;
  }

  const hyphenCount = (hostname.match(/-/g) ?? []).length;
  if (hostname.length > 35 || parsedUrl.pathname.length > 50 || hyphenCount >= 3) {
    flags.push("long-or-hyphen-stacked");
    points += 5;
  }

  if (/\.apk(?:$|[?#])/i.test(parsedUrl.pathname)) {
    flags.push("apk-direct-download");
    points += 12;
  }

  const flagWeights = flags.map((flag) => ({
    flag,
    weight: Math.round((1 / Math.max(1, flags.length)) * 100) / 100,
  }));

  return {
    raw,
    hostname,
    registrableDomain,
    officialDomain,
    flags,
    flagWeights,
    points: Math.min(45, points),
  };
}

export function inspectAllUrls(urls: string[]): {
  findings: UrlFinding[];
  totalPoints: number;
} {
  const findings = urls.map(inspectUrl);
  const rawSum = findings.reduce((sum, f) => sum + f.points, 0);
  return {
    findings,
    totalPoints: Math.min(25, rawSum),
  };
}

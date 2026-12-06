import type { Signal, UrlFinding } from "../../shared/types.js";
import { BRAND_OFFICIAL_DOMAINS } from "./urlInspector.js";

const BRAND_PATTERNS: { brand: string; label: string; regex: RegExp }[] = [
  { brand: "sbi", label: "SBI", regex: /\b(?:sbi|state bank|yono)\b/i },
  { brand: "hdfc", label: "HDFC", regex: /\bhdfc\b/i },
  { brand: "icici", label: "ICICI", regex: /\bicici\b/i },
  { brand: "axis", label: "Axis Bank", regex: /\baxis\s*bank\b/i },
  { brand: "kotak", label: "Kotak", regex: /\bkotak\b/i },
  { brand: "paytm", label: "Paytm", regex: /\bpaytm\b/i },
  { brand: "phonepe", label: "PhonePe", regex: /\bphonepe\b/i },
  { brand: "indiapost", label: "India Post", regex: /\b(?:india\s*post|indiapost)\b/i },
  { brand: "uidai", label: "UIDAI / Aadhaar", regex: /\b(?:uidai|aadhaar)\b/i },
  { brand: "incometax", label: "Income Tax", regex: /\bincome\s*tax\b/i },
  { brand: "epfo", label: "EPFO", regex: /\bepfo\b/i },
  { brand: "parivahan", label: "Parivahan / e-Challan", regex: /\b(?:parivahan|e[- ]?challan)\b/i },
  { brand: "bescom", label: "BESCOM", regex: /\bbescom\b/i },
  { brand: "rbi", label: "RBI", regex: /\b(?:rbi|reserve bank)\b/i },
  { brand: "npci", label: "NPCI", regex: /\bnpci\b/i },
  { brand: "amazon", label: "Amazon", regex: /\bamazon\b/i },
  { brand: "flipkart", label: "Flipkart", regex: /\bflipkart\b/i },
  { brand: "irctc", label: "IRCTC", regex: /\birctc\b/i },
];

export function detectBrandDomainMismatch(
  text: string,
  urlFindings: UrlFinding[]
): Signal[] {
  if (urlFindings.length === 0) return [];

  for (const { brand, label, regex } of BRAND_PATTERNS) {
    if (!regex.test(text)) continue;
    const allowed = BRAND_OFFICIAL_DOMAINS[brand] ?? [];

    for (const u of urlFindings) {
      if (u.officialDomain) continue;
      const reg = u.registrableDomain ?? "";
      const isGov = reg.endsWith(".gov.in") || u.hostname.endsWith(".gov.in");
      if (isGov || allowed.includes(reg)) continue;

      return [
        {
          id: "brand_domain_mismatch",
          category: "Brand-Domain Mismatch",
          label: `Claims ${label} but links to non-official domain`,
          points: 25,
          evidence: `Claimed ${label} -> links to ${u.registrableDomain ?? u.hostname}`,
          source: "rule",
        },
      ];
    }
  }

  return [];
}

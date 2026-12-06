import type { Signal } from "../../shared/types";

export interface PatternRule {
  id: string;
  category: string;
  label: string;
  regex: RegExp[];
  points: number;
}

export const PATTERN_RULES: PatternRule[] = [
  {
    id: "urgency_deadline",
    category: "Urgency & Deadline",
    label: "Artificial deadline or immediate action pressure",
    regex: [
      /\b(?:within|in)\s+\d+\s*(?:hours?|hrs?|minutes?|mins?|days?)\b/i,
      /\b(?:urgent|immediately|right now|act fast|last chance|expires? today|suspended today|blocked today)\b/i,
    ],
    points: 12,
  },
  {
    id: "authority_impersonation",
    category: "Authority Impersonation",
    label: "Impersonates bank, regulator, police, or government agency",
    regex: [
      /\b(?:RBI|Reserve Bank|CBI|ED|NCB|TRAI|Income Tax|UIDAI|Cyber Cell|Crime Branch|Customs|Mumbai Police|Delhi Police)\b/i,
      /\b(?:SBI|HDFC|ICICI|Axis Bank|Kotak|India Post|FedEx|DHL)\s+(?:support|team|desk|alert|security|department)\b/i,
    ],
    points: 14,
  },
  {
    id: "credential_request",
    category: "Credential / OTP Request",
    label: "Requests OTP, PIN, CVV, or password",
    regex: [
      /(?<!\b(?:do not|don't|never)\s+)\b(?:share|send|enter|provide|verify|confirm|tell|submit)\b[^.\n]{0,30}\b(?:otp|pin|cvv|password|passcode|mpin|upi pin)\b/i,
      /\b(?:otp|pin|cvv|mpin|upi pin)\b[^.\n]{0,25}\b(?:to receive|to verify|to unblock|to claim|here)\b/i,
    ],
    points: 25,
  },
  {
    id: "upi_collect_refund",
    category: "Payment / UPI Collect",
    label: "Claims you must pay or enter PIN to receive a refund/money",
    regex: [
      /\b(?:collect request|accept request|pay to receive|enter (?:your )?(?:upi )?pin to receive|scan (?:qr|code) to receive)\b/i,
      /\b(?:refund|cashback|prize)\b[^.\n]{0,35}\b(?:approve|accept|pay|upi pin|collect)\b/i,
    ],
    points: 25,
  },
  {
    id: "kyc_block",
    category: "KYC / Account Blocked",
    label: "Threatens account, KYC, PAN, or SIM deactivation",
    regex: [
      /\b(?:kyc|pan|aadhaar|sim|account)\b[^.\n]{0,30}\b(?:expired?|pending|suspended|blocked|deactivated|frozen|hold|update)\b/i,
      /\b(?:update|complete|verify)\s+(?:your\s+)?kyc\b/i,
    ],
    points: 16,
  },
  {
    id: "prize_lottery",
    category: "Prize / Cashback",
    label: "Unsolicited prize, lottery, or cashback lure",
    regex: [
      /\b(?:won|winner|congratulations|lucky draw|lottery|jackpot|bumper prize)\b/i,
      /\b(?:claim|unlock)\s+(?:your\s+)?(?:reward|cashback|prize|gift|bonus)\b/i,
    ],
    points: 14,
  },
  {
    id: "job_investment",
    category: "Job / Investment Scam",
    label: "Promises easy task-based income or guaranteed returns",
    regex: [
      /\b(?:part[- ]time|work from home|wfh|daily income|per day|like\s*(?:&|and)\s*subscribe|telegram task)\b/i,
      /\b(?:guaranteed returns|double your money|risk[- ]free profit|earn\s*(?:₹|Rs\.?|INR)?\s*\d[\d,]*\s*(?:daily|weekly))\b/i,
    ],
    points: 16,
  },
  {
    id: "parcel_customs",
    category: "Parcel / Customs Fee",
    label: "Demands customs duty or fee to release a parcel",
    regex: [
      /\b(?:parcel|package|shipment|courier)\b[^.\n]{0,35}\b(?:held|seized|customs|duty|clearance|fee|address)\b/i,
      /\b(?:customs|clearance)\s+(?:fee|charges?|duty)\b/i,
    ],
    points: 15,
  },
  {
    id: "remote_access_app",
    category: "Remote-Access App",
    label: "Asks to install remote-access software or an APK",
    regex: [
      /\b(?:install|download|open)\b[^.\n]{0,30}\b(?:AnyDesk|TeamViewer|QuickSupport|RustDesk|AeroAdmin|\.apk)\b/i,
      /\b(?:AnyDesk|TeamViewer|QuickSupport)\b/i,
    ],
    points: 25,
  },
  {
    id: "digital_arrest",
    category: "Digital Arrest / Legal Threat",
    label: "Threatens arrest, warrant, FIR, or money-laundering case",
    regex: [
      /\b(?:digital arrest|arrest warrant|non[- ]bailable|fir\s+(?:filed|registered)|money laundering|narcotics|drugs in (?:your )?parcel)\b/i,
      /\b(?:stay on (?:video )?call|do not disconnect|skype|whatsapp video)\b[^.\n]{0,35}\b(?:police|cbi|officer|court|case)\b/i,
    ],
    points: 25,
  },
  {
    id: "secrecy_isolation",
    category: "Secrecy / Isolation",
    label: "Instructs victim not to tell family, bank, or anyone",
    regex: [
      /\b(?:do not|don't|never)\s+(?:tell|inform|share with|discuss with)\s+(?:anyone|family|friends|bank|police)\b/i,
      /\b(?:strictly confidential|keep this secret|stay alone)\b/i,
    ],
    points: 18,
  },
  {
    id: "generic_greeting_link",
    category: "Generic Greeting + Link",
    label: "Generic greeting paired with a call-to-action link",
    regex: [
      /\b(?:dear (?:customer|user|sir\/madam|valued member))\b[^.\n]{0,60}\b(?:click|tap|visit|open|verify)\b/i,
    ],
    points: 8,
  },
];

export function matchPatterns(text: string): Signal[] {
  const signals: Signal[] = [];

  for (const rule of PATTERN_RULES) {
    for (const re of rule.regex) {
      const m = re.exec(text);
      if (m && m[0]) {
        signals.push({
          id: rule.id,
          category: rule.category,
          label: rule.label,
          points: rule.points,
          evidence: m[0].trim(),
          source: "rule",
        });
        break;
      }
    }
  }

  return signals;
}

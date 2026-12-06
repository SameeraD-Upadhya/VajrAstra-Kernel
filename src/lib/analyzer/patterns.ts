import type { Signal } from "../../shared/types";

export type ScoreBucket =
  | "credential"
  | "financial"
  | "identity"
  | "psychological";

export interface PatternRule {
  id: string;
  category: string;
  bucket: ScoreBucket;
  label: string;
  regex: RegExp[];
  points: number;
}

export const PATTERN_RULES: PatternRule[] = [
  {
    id: "urgency_deadline",
    category: "Urgency & Deadline",
    bucket: "psychological",
    label: "Artificial deadline or immediate action pressure",
    regex: [
      /\b(?:within|in)\s+\d+\s*(?:hours?|hrs?|minutes?|mins?|days?)\b/i,
      /\b(?:urgent|immediately|right now|act fast|last chance|expires? today|suspended today|blocked today|tonight)\b/i,
    ],
    points: 12,
  },
  {
    id: "authority_impersonation",
    category: "Authority Impersonation",
    bucket: "identity",
    label: "Impersonates bank, regulator, police, or government agency",
    regex: [
      /\b(?:RBI|Reserve Bank|CBI|ED|NCB|TRAI|Income Tax|UIDAI|Cyber Cell|Crime Branch|Customs|Mumbai Police|Delhi Police|Electricity Board|DISCOM|MSEDCL|BSES|BESCOM)\b/i,
      /\b(?:SBI|HDFC|ICICI|Axis Bank|Kotak|India Post|FedEx|DHL)\s+(?:support|team|desk|alert|security|department)\b/i,
    ],
    points: 14,
  },
  {
    id: "credential_request",
    category: "Credential / OTP Request",
    bucket: "credential",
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
    bucket: "financial",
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
    bucket: "psychological",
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
    bucket: "financial",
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
    bucket: "financial",
    label: "Promises easy task-based income, VIP stock/IPO/crypto groups, or guaranteed returns",
    regex: [
      /\b(?:part[- ]time|work from home|wfh|daily income|per day|like\s*(?:&|and)\s*subscribe|telegram task)\b/i,
      /\b(?:guaranteed returns|double your money|risk[- ]free profit|earn\s*(?:₹|Rs\.?|INR)?\s*\d[\d,]*\s*(?:daily|weekly))\b/i,
      /\b(?:vip\s+(?:stock|ipo|trading|crypto)\s+group|institutional\s+ipo|pre[- ]ipo\s+allocation|200%\s+profit)\b/i,
    ],
    points: 16,
  },
  {
    id: "parcel_customs",
    category: "Parcel / Customs / e-Challan",
    bucket: "identity",
    label: "Demands customs duty, parcel fee, or fake traffic e-Challan payment",
    regex: [
      /\b(?:parcel|package|shipment|courier)\b[^.\n]{0,35}\b(?:held|seized|customs|duty|clearance|fee|address)\b/i,
      /\b(?:customs|clearance)\s+(?:fee|charges?|duty)\b/i,
      /\b(?:e[- ]?challan|traffic\s+challan|pending\s+challan)\b[^.\n]{0,40}\b(?:pay|settle|fine|court|lok adalat)\b/i,
    ],
    points: 15,
  },
  {
    id: "remote_access_app",
    category: "Remote-Access App",
    bucket: "credential",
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
    bucket: "psychological",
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
    bucket: "psychological",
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
    bucket: "identity",
    label: "Generic greeting paired with a call-to-action link",
    regex: [
      /\b(?:dear (?:customer|user|sir\/madam|valued member))\b[^.\n]{0,60}\b(?:click|tap|visit|open|verify)\b/i,
    ],
    points: 8,
  },
  {
    id: "utility_disconnect",
    category: "Utility Disconnection",
    bucket: "psychological",
    label: "Threatens electricity or utility disconnection tonight",
    regex: [
      /\b(?:electricity|power|meter|connection)\b[^.\n]{0,35}\b(?:disconnect(?:ed)?|cut)\b[^.\n]{0,25}\b(?:tonight|today|\d+\s*(?:pm|hours?|hrs?))\b/i,
      /\b(?:previous month bill not updated|electricity officer)\b/i,
    ],
    points: 18,
  },
  {
    id: "fake_customer_care",
    category: "Fake Customer Care",
    bucket: "identity",
    label: "Directs user to call a personal 10-digit mobile number for support",
    regex: [
      /\b(?:call|contact|helpline|support|officer)\b[^.\n]{0,30}(?:\+91[\s-]?|0)?\b[6-9]\d{4}[\s-]?\d{5}\b/i,
    ],
    points: 14,
  },
  {
    id: "advance_fee",
    category: "Advance Fee Demand",
    bucket: "financial",
    label: "Demands upfront registration, processing, or release fee",
    regex: [
      /\b(?:processing|registration|activation|verification|security|release)\s+(?:fee|charge|deposit)\b/i,
      /\bpay\s+(?:₹|Rs\.?|INR)?\s*\d[\d,]*\s+(?:first|upfront|to unlock|to release)\b/i,
    ],
    points: 16,
  },
  {
    id: "hinglish_scam_pressure",
    category: "Hinglish Scam Pressure",
    bucket: "psychological",
    label: "Uses Hinglish urgency or credential-harvesting phrases",
    regex: [
      /\b(?:account band ho jayega|khata band ho jayega|sim band ho jayega)\b/i,
      /\b(?:turant kyc|abhi kyc|kyc karaye|kyc update kare)\b/i,
      /\b(?:otp bhejo|otp batao|pin daalo|pin dalo)\b/i,
    ],
    points: 18,
  },
];

export const RULE_BUCKET_BY_ID: Record<string, ScoreBucket> = Object.fromEntries(
  PATTERN_RULES.map((r) => [r.id, r.bucket])
);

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

import type { Signal } from "../../shared/types.js";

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
  weight: number;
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
    weight: 0.25,
    points: 25,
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
    weight: 0.22,
    points: 22,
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
    weight: 0.78,
    points: 78,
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
    weight: 0.78,
    points: 78,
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
    weight: 0.42,
    points: 42,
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
    weight: 0.35,
    points: 35,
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
    weight: 0.45,
    points: 45,
  },
  {
    id: "parcel_customs",
    category: "Parcel / Customs / e-Challan",
    bucket: "identity",
    label: "Demands customs duty, parcel fee, or fake traffic e-Challan payment",
    regex: [
      /\b(?:parcel|package|shipment|courier)\b[^.\n]{0,35}\b(?:held|seized|customs|duty|clearance|fee|address)\b/i,
      /\b(?:customs|clearance)\s+(?:fee|charges?|duty)\b/i,
      /\b(?:e[- ]?challan|traffic\s+challan|pending\s+challan)\b[\s\S]{0,60}\b(?:pay|settle|fine|court|lok adalat)\b/i,
    ],
    weight: 0.45,
    points: 45,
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
    weight: 0.78,
    points: 78,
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
    weight: 0.65,
    points: 65,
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
    weight: 0.45,
    points: 45,
  },
  {
    id: "generic_greeting_link",
    category: "Generic Greeting + Link",
    bucket: "identity",
    label: "Generic greeting paired with a call-to-action link",
    regex: [
      /\b(?:dear (?:customer|user|sir\/madam|valued member))\b[^.\n]{0,60}\b(?:click|tap|visit|open|verify)\b/i,
    ],
    weight: 0.12,
    points: 12,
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
    weight: 0.48,
    points: 48,
  },
  {
    id: "fake_customer_care",
    category: "Fake Customer Care",
    bucket: "identity",
    label: "Directs user to call a personal 10-digit mobile number for support",
    regex: [
      /\b(?:call|contact|helpline|support|officer)\b[^.\n]{0,30}(?:\+91[\s-]?|0)?\b[6-9]\d{4}[\s-]?\d{5}\b/i,
    ],
    weight: 0.35,
    points: 35,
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
    weight: 0.45,
    points: 45,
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
    weight: 0.48,
    points: 48,
  },
  {
    id: "courier_redelivery_address",
    category: "Courier Redelivery",
    bucket: "identity",
    label: "Claims incomplete address or demands redelivery fee",
    regex: [
      /\b(?:incomplete address|could not be delivered|update delivery address|redelivery fee)\b/i,
    ],
    weight: 0.42,
    points: 42,
  },
  {
    id: "fake_incoming_payment",
    category: "Fake Incoming Payment",
    bucket: "financial",
    label: "Claims money was received/credited and asks to click link to claim",
    regex: [
      /\b(?:received|credited)\b[^.\n]{0,40}(?:₹|Rs\.?|INR|PhonePe|GPay)[^.\n]{0,40}\b(?:tap|click|accept|claim)\b/i,
    ],
    weight: 0.62,
    points: 62,
  },
  {
    id: "sim_pan_deactivation",
    category: "SIM / PAN Deactivation",
    bucket: "psychological",
    label: "Threatens SIM/eSIM deactivation or PAN-Aadhaar penalty",
    regex: [
      /\b(?:sim|esim)\b[^.\n]{0,25}\b(?:deactivated|blocked|5g kyc upgrade)\b/i,
      /\bpan\b[^.\n]{0,30}\b(?:not linked to aadhaar|penalty)\b/i,
    ],
    weight: 0.48,
    points: 48,
  },
  {
    id: "instant_loan_lure",
    category: "Instant Loan Lure",
    bucket: "financial",
    label: "Promises pre-approved instant loan with link",
    regex: [
      /\b(?:pre[- ]approved loan|instant disbursal)\b[^.\n]{0,50}\b(?:low interest|click|apply|link)\b/i,
    ],
    weight: 0.35,
    points: 35,
  },
  {
    id: "escrow_deposit_coercion",
    category: "Escrow / Deposit Coercion",
    bucket: "financial",
    label: "Demands refundable security deposit or transfer to RBI/escrow verification account",
    regex: [
      /\b(?:refundable security deposit|escrow account|rbi verification account|clear your name)\b/i,
    ],
    weight: 0.72,
    points: 72,
  },
  {
    id: "sextortion_blackmail",
    category: "Sextortion / Blackmail",
    bucket: "psychological",
    label: "Threatens to leak recorded video to social media or contacts",
    regex: [
      /\b(?:recorded video|viral on social media|send to your contacts)\b/i,
    ],
    weight: 0.75,
    points: 75,
  },
  {
    id: "multilingual_scam_signals",
    category: "Multilingual Scam Signal",
    bucket: "psychological",
    label: "Detects Indian regional-language scam keywords (OTP/KYC/block/prize/arrest)",
    regex: [
      /(?:ओटीपी|केवाईसी|खाता बंद|इनाम|गिरफ्तार|डिजिटल अरेस्ट)/,
      /(?:ಒಟಿಪಿ|ಕೆವೈಸಿ|ಖಾತೆ ಬಂದ್|ಬಹುಮಾನ|ಬಂಧನ)/,
      /(?:ஓடிபி|கேஒய்சி|கணக்கு முடக்கம்|பரிசு|கைது)/,
      /(?:ఓటీపీ|కేవైసీ|ఖాతా బ్లాక్|బహుమతి|అరెస్ట్)/,
    ],
    weight: 0.45,
    points: 45,
  },
];

export const RULE_WEIGHT_BY_ID: Record<string, number> = Object.fromEntries(
  PATTERN_RULES.map((r) => [r.id, r.weight])
);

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

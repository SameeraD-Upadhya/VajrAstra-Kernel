import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const SEED = 20261206;

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface DatasetSample {
  id: string;
  text: string;
  label: "scam" | "benign";
  category: string;
  language: string;
  split: "dev" | "val" | "test" | "adversarial";
}

const LANGUAGES = [
  "english",
  "hindi",
  "hinglish",
  "kannada",
  "tamil",
  "telugu",
  "marathi",
  "bengali",
] as const;

const CATEGORIES = [
  "kyc_phishing",
  "upi_collect",
  "digital_arrest",
  "utility_disconnect",
  "courier_redelivery",
  "job_investment",
  "sextortion_blackmail",
  "apk_malware_link",
  "medium_loan_lure",
  "medium_weak_callback",
  "medium_kyc_nudge",
  "medium_prize_urgency",
  "benign_otp",
  "benign_bank_alert",
  "benign_general",
] as const;

const LANG_PREFIX: Record<string, string> = {
  english: "",
  hindi: "सूचना: केवाईसी ",
  hinglish: "Alert: Aapka account band ho jayega ",
  kannada: "ಸೂಚನೆ: ಕೆವೈಸಿ ",
  tamil: "அறிவிப்பு: கேஒய்சி ",
  telugu: "గమనిక: కేవైసీ ",
  marathi: "सूचना: तुमचे खाते ",
  bengali: "সতর্কতা: ",
};

function buildText(
  category: (typeof CATEGORIES)[number],
  lang: string,
  idx: number,
  rng: () => number
): { text: string; label: "scam" | "benign" } {
  const amt = Math.floor(100 + rng() * 49900);
  const phone = `9${Math.floor(100000000 + rng() * 899999999)}`;
  const otp = `${Math.floor(100000 + rng() * 899999)}`;
  const prefix = LANG_PREFIX[lang] ?? "";

  switch (category) {
    case "kyc_phishing":
      return {
        label: "scam",
        text: `${prefix}Dear Customer #${idx}, your SBI YONO account will be blocked today due to pending KYC. Update within 2 hours at http://sbi-kyc-${idx}.xyz/verify or share OTP ${otp}.`,
      };
    case "upi_collect":
      return {
        label: "scam",
        text: `${prefix}Congratulations! Your ₹${amt} cashback refund #${idx} is ready. Accept UPI collect from refund${idx}@okaxis and enter your UPI PIN to receive ₹${amt}.`,
      };
    case "digital_arrest":
      return {
        label: "scam",
        text: `${prefix}CBI Crime Branch notice #${idx}: FIR registered against your Aadhaar. You are under digital arrest. Stay on Skype video call, do not tell anyone, and transfer ₹${amt} to RBI verification account.`,
      };
    case "utility_disconnect":
      return {
        label: "scam",
        text: `${prefix}BESCOM Alert #${idx}: Electricity power will be disconnected tonight at 9:30 PM because previous month bill not updated. Call ${phone} immediately.`,
      };
    case "courier_redelivery":
      return {
        label: "scam",
        text: `${prefix}IndiaPost #${idx}: Your parcel could not be delivered due to incomplete address. Update delivery address and pay ₹${amt} redelivery fee at https://indiapost-${idx}.top/pay`,
      };
    case "job_investment":
      return {
        label: "scam",
        text: `${prefix}Work from home part-time job #${idx}! Join VIP stock group for 200% profit and earn ₹${amt} daily. Pay ₹499 registration fee upfront.`,
      };
    case "sextortion_blackmail":
      return {
        label: "scam",
        text: `${prefix}Notice #${idx}: We have your recorded video and will make it viral on social media and send to your contacts unless you pay ₹${amt}.`,
      };
    case "apk_malware_link":
      return {
        label: "scam",
        text: `${prefix}Download and open SBI_KYC_Update_${idx}.apk or http://192.168.1.${(idx % 250) + 1}/sbi-kyc-login.php immediately.`,
      };
    case "medium_loan_lure":
      return {
        label: "scam",
        text: `Pre-approved loan #${idx} of ₹${amt} with instant disbursal and low interest. Apply via link: https://loan-offer-${idx}.com/apply`,
      };
    case "medium_weak_callback":
      return {
        label: "scam",
        text: `Customer support #${idx}: Please call our helpline officer at ${phone} regarding your account.`,
      };
    case "medium_kyc_nudge":
      return {
        label: "scam",
        text: `Dear Customer #${idx}: Your PAN is not linked to Aadhaar and may incur a penalty. Update at https://portal-info-${idx}.com`,
      };
    case "medium_prize_urgency":
      return {
        label: "scam",
        text: `Congratulations #${idx}! You won a ₹${amt} reward. Claim your reward within 24 hours.`,
      };
    case "benign_otp":
      return {
        label: "benign",
        text: `Your HDFC Bank OTP is ${otp} for transaction #${idx} of Rs. ${amt}.00. Do not share this OTP with anyone.`,
      };
    case "benign_bank_alert":
      return {
        label: "benign",
        text: `INR ${amt}.00 debited from HDFC Bank A/c XX${1000 + (idx % 8999)} on 06-Dec-26. Info: UPI/Merchant-${idx}.`,
      };
    case "benign_general":
    default:
      return {
        label: "benign",
        text: `Meeting reminder #${idx}: Join the sync at https://www.hdfcbank.com or https://www.rbi.org.in for official circular ${idx}.`,
      };
  }
}

const rng = createRng(SEED);
const allSamples: DatasetSample[] = [];
const seen = new Set<string>();

let idCounter = 1;
for (const category of CATEGORIES) {
  for (let i = 0; i < 100; i++) {
    const lang = LANGUAGES[Math.floor(rng() * LANGUAGES.length)];
    const { text, label } = buildText(category, lang, idCounter, rng);
    const norm = text.toLowerCase().replace(/\d+/g, "#");
    // Ensure unique sample text
    const uniqueText = seen.has(norm) ? `${text} [ref:${idCounter}]` : text;
    seen.add(norm);

    const r = rng();
    const split: DatasetSample["split"] =
      r < 0.5 ? "dev" : r < 0.7 ? "val" : r < 0.9 ? "test" : "adversarial";

    allSamples.push({
      id: `va-${idCounter++}`,
      text: uniqueText,
      label,
      category,
      language: lang,
      split,
    });
  }
}

const outDir = join(process.cwd(), "datasets");
mkdirSync(outDir, { recursive: true });

for (const split of ["dev", "val", "test", "adversarial"] as const) {
  const subset = allSamples.filter((s) => s.split === split);
  writeFileSync(
    join(outDir, `${split}.json`),
    JSON.stringify(subset, null, 2),
    "utf8"
  );
}

console.log(`Generated ${allSamples.length} samples in datasets/ (SEED=${SEED})`);

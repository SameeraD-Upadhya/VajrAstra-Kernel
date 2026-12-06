import type { ActionState, AnalysisResult, Playbook } from "../../shared/types";

const HELPLINES = [
  { label: "National Cyber Crime Helpline", value: "1930" },
  { label: "Cyber Crime Portal", value: "cybercrime.gov.in" },
  { label: "Chakshu (Suspected Fraud)", value: "sancharsaathi.gov.in" },
];

export function getPlaybook(
  state: ActionState,
  result?: AnalysisResult
): Playbook {
  const isLowRisk = result?.level === "low";
  const category = result?.scamCategory ?? "";

  if (isLowRisk && state === "received") {
    return {
      state,
      headline: "Low Risk — Verify Independently",
      helplines: HELPLINES,
      steps: [
        {
          title: "Verify via official app if unsure",
          detail:
            "No strong scam indicators were detected. If this relates to a bank or order, confirm directly inside the official app.",
        },
        {
          title: "Never share OTPs or PINs",
          detail:
            "Even for legitimate alerts, never share your OTP, UPI PIN, or CVV with anyone over call or chat.",
        },
      ],
    };
  }

  switch (state) {
    case "transferred_money":
      return {
        state,
        headline: "Golden-Hour Financial Recovery",
        helplines: HELPLINES,
        steps: [
          {
            title: "Call 1930 immediately (within the golden hour)",
            detail:
              "Report the transaction to 1930 right away to request a lien/hold on the recipient account (early reporting improves freeze chances but does not guarantee recovery).",
            urgent: true,
          },
          {
            title: "Call your bank to freeze & dispute",
            detail:
              "Request an immediate block on your card/UPI/netbanking and raise an unauthorized-transaction dispute.",
            urgent: true,
          },
          {
            title: "Preserve UTR, timestamps, and screenshots",
            detail:
              "Save the 12-digit UTR/RRN, beneficiary UPI ID/account, chat logs, and SMS alerts for your cybercrime.gov.in filing.",
            urgent: true,
          },
          {
            title: "Remember: UPI PIN is only for debiting",
            detail:
              "You NEVER enter a UPI PIN to receive money, and NPCI discontinued P2P UPI collect requests from Oct 2025.",
          },
        ],
      };

    case "approved_upi":
      return {
        state,
        headline: "UPI Approval Containment",
        helplines: HELPLINES,
        steps: [
          {
            title: "Check bank balance & call 1930 immediately",
            detail:
              "If money was debited, call 1930 and your bank's fraud desk immediately with the UTR number.",
            urgent: true,
          },
          {
            title: "Disable UPI / revoke autopay mandates",
            detail:
              "Open your UPI app, check 'Autopay / Mandates', revoke any unknown mandate, and temporarily disable UPI if needed.",
            urgent: true,
          },
          {
            title: "UPI PIN = debit only",
            detail:
              "You never enter a UPI PIN to receive a refund or cashback; NPCI discontinued P2P collect requests from Oct 2025.",
          },
        ],
      };

    case "shared_creds":
      return {
        state,
        headline: "Credential & Account Containment",
        helplines: HELPLINES,
        steps: [
          {
            title: "Block cards, UPI, and netbanking now",
            detail:
              "Call your bank's official helpline (from the back of your card) to temporarily freeze debit/credit cards and UPI.",
            urgent: true,
          },
          {
            title: "Change passwords from a clean device",
            detail:
              "Update your banking, email, and primary passwords using a separate trusted device, and revoke all active sessions.",
            urgent: true,
          },
          {
            title: "Enable hardware/app-based 2FA",
            detail:
              "Turn on 2-factor authentication on email and financial accounts to stop SIM/OTP-based takeovers.",
            urgent: true,
          },
          {
            title: "Monitor statements & report on cybercrime.gov.in",
            detail:
              "Watch for unauthorized debits and file a preventive report at cybercrime.gov.in.",
          },
        ],
      };

    case "shared_personal_info":
      return {
        state,
        headline: "Identity & Personal Data Protection",
        helplines: HELPLINES,
        steps: [
          {
            title: "Lock Aadhaar biometrics on uidai.gov.in",
            detail:
              "If you shared Aadhaar/PAN details, lock your biometrics via the mAadhaar app or uidai.gov.in.",
            urgent: true,
          },
          {
            title: "Watch for follow-up impersonation calls",
            detail:
              category.includes("Digital Arrest")
                ? "Indian law enforcement never conducts 'digital arrest' over Skype/WhatsApp video. Hang up and block."
                : "Scammers often use leaked personal info to sound convincing in a second call. Verify independently.",
          },
          {
            title: "Report on cybercrime.gov.in / Chakshu",
            detail:
              "Log the incident at cybercrime.gov.in or sancharsaathi.gov.in.",
          },
        ],
      };

    case "downloaded_file":
      return {
        state,
        headline: "Device Isolation & Malware Removal",
        helplines: HELPLINES,
        steps: [
          {
            title: "Turn on Airplane Mode / disconnect network",
            detail:
              "Disconnect Wi-Fi and mobile data immediately to cut off remote-access tools (AnyDesk, TeamViewer) or APK command channels.",
            urgent: true,
          },
          {
            title: "Uninstall unknown APKs & remote-access apps",
            detail:
              "Remove any recently installed .apk, AnyDesk, TeamViewer, or QuickSupport app and revoke Accessibility/Device Admin permissions.",
          },
          {
            title: "Run Google Play Protect / antivirus scan",
            detail:
              "Scan the device before reconnecting, and change banking/email passwords from a separate clean device.",
          },
        ],
      };

    case "opened_link":
      return {
        state,
        headline: "Browser & Session Hygiene",
        helplines: HELPLINES,
        steps: [
          {
            title: "Close the tab immediately",
            detail:
              "Do not enter any personal details, OTP, card number, or UPI PIN on the page.",
          },
          {
            title: "Clear site data & check downloads",
            detail:
              "Clear browser cache/cookies for that domain and verify no .apk or executable was downloaded.",
          },
          {
            title: "Run a quick device security check",
            detail:
              "If you typed anything on the page, switch to 'Shared Credentials' or 'Shared Personal Info' immediately.",
          },
        ],
      };

    case "received":
    default:
      return {
        state: "received",
        headline: "Preventive Block & Report",
        helplines: HELPLINES,
        steps: [
          {
            title: "Do not reply, click links, or call back",
            detail:
              category.includes("Digital Arrest")
                ? "Real police/CBI never demand money or 'digital arrest' on video calls. Hang up immediately."
                : "Engagement confirms your number is active and invites follow-up social engineering.",
          },
          {
            title: "Verify independently via official app/website",
            detail:
              "Check your bank, utility, or courier status directly in the official app—never via links in SMS/WhatsApp.",
          },
          {
            title: "Block & report in-app or on Chakshu",
            detail:
              "Report the sender in WhatsApp/SMS and forward scam details to cybercrime.gov.in or sancharsaathi.gov.in.",
          },
        ],
      };
  }
}

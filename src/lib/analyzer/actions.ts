import type { ActionState, AnalysisResult, Playbook } from "../../shared/types.js";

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
      exposureLevel: "preventive",
      helplines: HELPLINES,
      doNotDo: [
        "Do not share OTPs, UPI PINs, or CVVs even if the sender looks official.",
        "Do not call back unverified 10-digit mobile numbers.",
      ],
      evidenceToPreserve: [],
      steps: [
        {
          title: "Verify via official app if unsure",
          detail:
            "No strong scam indicators were detected. If this relates to a bank or order, confirm directly inside the official app.",
        },
        {
          title: "Keep credentials private",
          detail:
            "Never share your OTP, UPI PIN, or password with anyone over call or chat.",
        },
      ],
    };
  }

  switch (state) {
    case "transferred_money":
      return {
        state,
        headline: "Golden-Hour Financial Recovery",
        exposureLevel: "compromise",
        helplines: HELPLINES,
        doNotDo: [
          "Do not pay any 'refund fee' or 'tax' to recover lost money.",
          "Do not enter your UPI PIN again—UPI PIN is only for debiting money.",
          "Do not trust anyone on social media claiming they can 'hack back' your funds.",
        ],
        evidenceToPreserve: [
          "12-digit UTR / RRN transaction reference",
          "Beneficiary UPI ID / bank account number",
          "Screenshots of chat, SMS alerts, and call logs",
        ],
        steps: [
          {
            title: "Call 1930 immediately (within the golden hour)",
            detail:
              "Report the transaction to 1930 right away to request a lien/hold on the recipient account (early reporting improves freeze chances but recovery is not guaranteed).",
            urgent: true,
          },
          {
            title: "Call your bank's official fraud desk to freeze & dispute",
            detail:
              "Request an immediate block on your card/UPI/netbanking and raise an unauthorized-transaction dispute.",
            urgent: true,
          },
          {
            title: "File on cybercrime.gov.in with UTR & screenshots",
            detail:
              "Upload the 12-digit UTR/RRN, beneficiary details, and chat/SMS evidence.",
            urgent: true,
          },
          {
            title: "Remember: UPI PIN is debit-only",
            detail:
              "You NEVER enter a UPI PIN to receive money, and NPCI discontinued P2P UPI collect requests from Oct 2025.",
          },
        ],
      };

    case "approved_upi":
      return {
        state,
        headline: "UPI Approval Containment",
        exposureLevel: "compromise",
        helplines: HELPLINES,
        doNotDo: [
          "Do not approve any follow-up collect request or mandate.",
          "Do not enter your UPI PIN to 'reverse' or 'receive' a refund.",
        ],
        evidenceToPreserve: [
          "UPI transaction ID / UTR",
          "Merchant/recipient VPA (UPI ID)",
          "Screenshot of the collect/mandate prompt",
        ],
        steps: [
          {
            title: "Check bank balance & call 1930 immediately",
            detail:
              "If money was debited, call 1930 and your bank's official fraud desk immediately (early reporting improves freeze chances, though recovery is not guaranteed).",
            urgent: true,
          },
          {
            title: "Revoke UPI autopay mandates & disable UPI if needed",
            detail:
              "Open your UPI app, check 'Autopay / Mandates', revoke any unknown mandate, and temporarily disable UPI.",
            urgent: true,
          },
          {
            title: "File on cybercrime.gov.in",
            detail:
              "Report the VPA and transaction reference at cybercrime.gov.in.",
          },
        ],
      };

    case "shared_creds":
      return {
        state,
        headline: "Credential & Account Containment",
        exposureLevel: "compromise",
        helplines: HELPLINES,
        doNotDo: [
          "Do not reuse the compromised password on any other account.",
          "Do not wait for an unauthorized debit before blocking your card/UPI.",
        ],
        evidenceToPreserve: [
          "Phishing URL or caller number",
          "Screenshots of the fake login/OTP prompt",
        ],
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
            title: "Enable app/hardware 2FA & monitor statements",
            detail:
              "Turn on 2-factor authentication on email and financial accounts and report on cybercrime.gov.in.",
          },
        ],
      };

    case "granted_permissions":
      return {
        state,
        headline: "Device Permission & Remote-Takeover Containment",
        exposureLevel: "compromise",
        helplines: HELPLINES,
        doNotDo: [
          "Do not keep Wi-Fi or mobile data enabled while removing the app.",
          "Do not log into banking apps from this device until it is cleaned.",
        ],
        evidenceToPreserve: [
          "APK filename or Play Store/sideload link",
          "Sender phone number or chat screenshot",
        ],
        steps: [
          {
            title: "Turn on Airplane Mode immediately",
            detail:
              "Cut off Wi-Fi and mobile data to sever remote-access or command-and-control channels.",
            urgent: true,
          },
          {
            title: "Revoke Accessibility, Device Admin & VPN permissions",
            detail:
              "Per CERT-In (CICA-2026-3492), go to Settings -> Accessibility / Device Admin Apps / VPN and revoke permissions before uninstalling the unknown APK or remote app.",
            urgent: true,
          },
          {
            title: "Change banking credentials from a separate clean device",
            detail:
              "Use another trusted device to change banking/email passwords and call your bank if any SMS/OTP forwarding occurred.",
            urgent: true,
          },
        ],
      };

    case "downloaded_file":
      return {
        state,
        headline: "Device Isolation & Malware Removal",
        exposureLevel: "compromise",
        helplines: HELPLINES,
        doNotDo: [
          "Do not open or install the downloaded .apk or executable.",
          "Do not grant Accessibility or Unknown Sources permissions.",
        ],
        evidenceToPreserve: [
          "Downloaded filename and source URL",
          "Sender contact details",
        ],
        steps: [
          {
            title: "Turn on Airplane Mode / disconnect network",
            detail:
              "Disconnect Wi-Fi and mobile data immediately if you opened the file or installed AnyDesk/TeamViewer.",
            urgent: true,
          },
          {
            title: "Delete the file & uninstall unknown APKs",
            detail:
              "Remove the downloaded file from Downloads and uninstall any unknown APK or remote-access app.",
          },
          {
            title: "Run Google Play Protect / antivirus scan",
            detail:
              "Scan the device before reconnecting, and change banking/email passwords from a separate clean device if it was executed.",
          },
        ],
      };

    case "shared_id_docs":
      return {
        state,
        headline: "Identity Document & Biometric Protection",
        exposureLevel: "exposure",
        helplines: HELPLINES,
        doNotDo: [
          "Do not share any OTPs sent for Aadhaar or PAN verification.",
          "Do not send additional selfies or video KYC clips to unverified contacts.",
        ],
        evidenceToPreserve: [
          "Chat/email thread showing which ID documents were shared",
          "Caller number or fake portal URL",
        ],
        steps: [
          {
            title: "Lock Aadhaar biometrics via mAadhaar / uidai.gov.in",
            detail:
              "Enable biometric lock immediately on uidai.gov.in or the mAadhaar app to prevent unauthorized AEPS/SIM-swap misuse.",
            urgent: true,
          },
          {
            title: "Monitor credit inquiries & bank alerts",
            detail:
              "Check your credit report for unauthorized loan inquiries and alert your bank if PAN/Aadhaar copies were leaked.",
          },
          {
            title: "Report on Chakshu (sancharsaathi.gov.in)",
            detail:
              "Log the suspected fraud communication on sancharsaathi.gov.in or cybercrime.gov.in.",
          },
        ],
      };

    case "shared_personal_info":
      return {
        state,
        headline: "Personal Data Exposure Containment",
        exposureLevel: "exposure",
        helplines: HELPLINES,
        doNotDo: [
          "Do not assume a follow-up caller is genuine just because they know your name or address.",
          "Do not share OTPs or PINs to 'verify' your identity.",
        ],
        evidenceToPreserve: [
          "Form URL or chat where personal info was entered",
        ],
        steps: [
          {
            title: "Watch for follow-up impersonation calls",
            detail:
              category.includes("Digital Arrest")
                ? "Indian law enforcement never conducts 'digital arrest' over video calls. Hang up and block."
                : "Scammers use leaked personal info to sound convincing in follow-up calls. Always verify independently.",
          },
          {
            title: "Report on cybercrime.gov.in / Chakshu",
            detail:
              "Log the phishing form or caller at sancharsaathi.gov.in.",
          },
        ],
      };

    case "suspicious_call":
      return {
        state,
        headline: "Coercive Call / Digital Arrest Defense",
        exposureLevel: "exposure",
        helplines: HELPLINES,
        doNotDo: [
          "Do not stay on the video/voice call or isolate yourself from family.",
          "Do not transfer money to any 'RBI verification' or 'escrow' account.",
        ],
        evidenceToPreserve: [
          "Caller phone number / Skype or WhatsApp handle",
          "Call recording or screenshot of fake warrant/badge",
        ],
        steps: [
          {
            title: "End the call immediately",
            detail:
              "'Digital Arrest' does not exist in Indian law. Police, CBI, ED, or RBI never conduct arrests or demand money over Skype/WhatsApp video.",
            urgent: true,
          },
          {
            title: "Verify independently via official station/bank numbers",
            detail:
              "If concerned, call your local police station or bank's official helpline—never a number given by the caller.",
          },
          {
            title: "Report caller on Chakshu (sancharsaathi.gov.in)",
            detail:
              "Report the impersonator number to Chakshu and block it.",
          },
        ],
      };

    case "opened_link":
      return {
        state,
        headline: "Browser & Session Hygiene",
        exposureLevel: "exposure",
        helplines: HELPLINES,
        doNotDo: [
          "Do not enter any OTP, PIN, card number, or personal details on the page.",
          "Do not install any APK prompted by the webpage.",
        ],
        evidenceToPreserve: [
          "Suspicious URL (defanged)",
          "Screenshot of the SMS/message containing the link",
        ],
        steps: [
          {
            title: "Close the tab immediately",
            detail:
              "Simply opening a link rarely compromises an updated browser if no data was entered and no file was downloaded.",
          },
          {
            title: "Clear site data & check downloads",
            detail:
              "Clear browser cache/cookies for that domain and verify no .apk or executable was downloaded.",
          },
          {
            title: "Switch state if you typed anything or downloaded a file",
            detail:
              "If you entered credentials or downloaded a file, select 'Shared OTP/PIN' or 'Downloaded File' above.",
          },
        ],
      };

    case "received":
    default:
      return {
        state: "received",
        headline: "Preventive Block & Report",
        exposureLevel: "preventive",
        helplines: HELPLINES,
        doNotDo: [
          "Do not reply, click links, or call back the sender.",
          "Do not share OTPs, PINs, or personal documents.",
        ],
        evidenceToPreserve: [
          "Screenshot of the message and sender ID/number",
        ],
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

import type { ActionState, AnalysisResult, Playbook } from "../../shared/types";

const HELPLINES = [
  { label: "National Cyber Crime Helpline", value: "1930" },
  { label: "Cyber Crime Portal", value: "cybercrime.gov.in" },
  { label: "Chakshu (Suspected Fraud)", value: "sancharsaathi.gov.in" },
];

export function getPlaybook(
  state: ActionState,
  _result?: AnalysisResult
): Playbook {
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
              "Report the unauthorized transaction to the National Cyber Crime Helpline (1930) to trigger an immediate lien/hold on the recipient account.",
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

    case "downloaded_file":
      return {
        state,
        headline: "Device Isolation & Malware Removal",
        helplines: HELPLINES,
        steps: [
          {
            title: "Disconnect from Wi-Fi and mobile data",
            detail:
              "Turn on Airplane Mode immediately to cut off remote-access tools (AnyDesk, TeamViewer) or APK command channels.",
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
              "If you typed anything on the page, switch to the 'Shared Credentials' playbook immediately.",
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
              "Engagement confirms your number is active and invites follow-up social engineering.",
          },
          {
            title: "Verify independently via official app/website",
            detail:
              "Check your bank or courier status directly in the official app—never via links in SMS/WhatsApp.",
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

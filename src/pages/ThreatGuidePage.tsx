import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { WindowFrame } from "../components/WindowFrame";

interface ActivityProfile {
  id: string;
  title: string;
  subtitle: string;
  trapFlow: [string, string, string];
  redFlags: [string, string, string];
  genuineSignals: [string, string, string];
  beforeAct: { doSteps: [string, string, string]; doNot: [string, string] };
  afterAct: [string, string, string];
  sampleMessage: string;
}

const ACTIVITIES: ActivityProfile[] = [
  {
    id: "upi-qr",
    title: "UPI & QR Payments",
    subtitle: "Collect requests, QR-to-receive, cashback refunds",
    trapFlow: [
      "Cashback or refund lure",
      "Urgency to claim before expiry",
      "Asks you to enter UPI PIN or scan QR",
    ],
    redFlags: [
      "Asks for UPI PIN to 'receive' money",
      "P2P collect request from unknown VPA",
      "QR code sent by buyer on OLX/classifieds",
    ],
    genuineSignals: [
      "Incoming UPI credit never needs a PIN",
      "Official merchant refund goes to source account",
      "NPCI discontinued P2P collect requests (Oct 2025)",
    ],
    beforeAct: {
      doSteps: [
        "Decline any collect request you did not initiate",
        "Verify cashback inside the official app only",
        "Check the payee VPA carefully before paying",
      ],
      doNot: [
        "Never enter UPI PIN to receive money",
        "Never scan a QR code to accept a refund",
      ],
    },
    afterAct: [
      "Call 1930 immediately with the 12-digit UTR/RRN",
      "Open UPI app -> Autopay/Mandates and revoke unknown mandates",
      "Call your bank's official fraud desk to freeze UPI & file dispute",
    ],
    sampleMessage:
      "Congratulations! Your ₹4,500 cashback refund is ready. Accept the UPI collect request from merchant.refund@okaxis and enter your UPI PIN to receive ₹4,500 into your account.",
  },
  {
    id: "bank-kyc",
    title: "Bank & KYC Alerts",
    subtitle: "Account blocked today, PAN/Aadhaar link, card block",
    trapFlow: [
      "Impersonates SBI/HDFC/ICICI alert",
      "Threatens account block within 2 hours",
      "Links to shortener or asks for OTP",
    ],
    redFlags: [
      "URL shortener (bit.ly) or .xyz/.top domain",
      "Asks to share OTP, CVV, or mPIN",
      "Generic 'Dear Customer' with urgent deadline",
    ],
    genuineSignals: [
      "Links only to official domain (e.g. sbi.co.in, hdfcbank.com)",
      "Contains 'Do not share this OTP with anyone'",
      "Masked account format (A/c XX1234) with no urgent link",
    ],
    beforeAct: {
      doSteps: [
        "Open your bank's official app directly to check KYC",
        "Check the sender domain before trusting any link",
        "Report scam SMS on Chakshu (sancharsaathi.gov.in)",
      ],
      doNot: [
        "Never click KYC update links in SMS/WhatsApp",
        "Never share OTP, PIN, or CVV over call or form",
      ],
    },
    afterAct: [
      "Block debit/credit cards and netbanking via official bank helpline",
      "Change banking and email passwords from a clean device",
      "Call 1930 and file on cybercrime.gov.in if any debit occurred",
    ],
    sampleMessage:
      "Dear Customer, your SBI YONO account will be blocked today due to pending KYC. Update immediately within 2 hours at http://bit.ly/sbi-kyc-verify-now or call 9876543210.",
  },
  {
    id: "digital-arrest",
    title: "Calls & Digital Arrest",
    subtitle: "Fake CBI/Police/TRAI video calls, escrow demands",
    trapFlow: [
      "Poses as CBI, Police, ED, or TRAI",
      "Claims FIR/drugs parcel & demands secrecy",
      "Coerces transfer to 'RBI verification' account",
    ],
    redFlags: [
      "Asks you to stay on Skype/WhatsApp video call",
      "Forbids telling family, friends, or bank",
      "Demands refundable security deposit or escrow transfer",
    ],
    genuineSignals: [
      "Real police/courts never conduct arrests on video",
      "Official summons are served physically/legally",
      "No agency asks for money to 'clear your name'",
    ],
    beforeAct: {
      doSteps: [
        "Hang up the video/voice call immediately",
        "Inform a family member or trusted friend right away",
        "Verify independently at your local police station",
      ],
      doNot: [
        "Never stay isolated on a video call",
        "Never transfer money to 'RBI' or 'escrow' accounts",
      ],
    },
    afterAct: [
      "End the call and block the caller immediately",
      "If money was transferred, call 1930 within the golden hour",
      "Report the caller number on Chakshu (sancharsaathi.gov.in)",
    ],
    sampleMessage:
      "This is CBI Crime Branch. An FIR for money laundering has been registered against your Aadhaar. You are under digital arrest. Stay on Skype video call, do not tell anyone in your family, and transfer ₹50,000 for verification.",
  },
  {
    id: "parcel-challan",
    title: "Parcel, Courier & e-Challan",
    subtitle: "Incomplete address SMS, customs fees, RTO APKs",
    trapFlow: [
      "Poses as India Post, FedEx, or Parivahan",
      "Claims parcel held or pending traffic challan",
      "Asks for small fee on spoofed domain or APK",
    ],
    redFlags: [
      "Domain like indiapost-parcel.xyz or echallan.top",
      "Asks to install an .apk file to view challan",
      "Demands ₹25–₹299 redelivery or customs fee",
    ],
    genuineSignals: [
      "Official India Post uses indiapost.gov.in",
      "Official e-Challan uses parivahan.gov.in",
      "Courier tracking never requires installing an APK",
    ],
    beforeAct: {
      doSteps: [
        "Track parcels only on indiapost.gov.in or carrier's app",
        "Check traffic challans only on parivahan.gov.in",
        "Delete any unsolicited .apk link immediately",
      ],
      doNot: [
        "Never pay 'redelivery fees' on third-party links",
        "Never install e-Challan or courier .apk files",
      ],
    },
    afterAct: [
      "If you entered card details, block the card via your bank",
      "If you installed an APK, turn on Airplane Mode and uninstall it",
      "Call 1930 if any unauthorized payment occurred",
    ],
    sampleMessage:
      "IndiaPost: Your parcel could not be delivered due to incomplete address. Update delivery address and pay ₹25 redelivery fee at https://indiapost-parcel.xyz/pay",
  },
  {
    id: "jobs-investments",
    title: "Jobs, Tasks & Investments",
    subtitle: "Telegram tasks, registration fees, VIP IPO groups",
    trapFlow: [
      "Promises ₹3,000/day or 200% IPO profit",
      "Builds trust with small initial payout",
      "Demands large upfront 'task' or 'VIP' deposit",
    ],
    redFlags: [
      "Guaranteed daily returns or risk-free profits",
      "Telegram/WhatsApp 'VIP stock/IPO' groups",
      "Upfront registration, activation, or release fee",
    ],
    genuineSignals: [
      "Legitimate employers never charge registration fees",
      "SEBI-registered advisors never guarantee returns",
      "IPO allotments happen only via ASBA/UPI in your broker app",
    ],
    beforeAct: {
      doSteps: [
        "Leave unsolicited Telegram/WhatsApp investment groups",
        "Verify company/broker registration on SEBI's portal",
        "Ignore 'like & subscribe for daily pay' offers",
      ],
      doNot: [
        "Never pay upfront fees to unlock job earnings",
        "Never transfer funds to personal accounts for 'VIP IPOs'",
      ],
    },
    afterAct: [
      "Stop sending any further 'unlock' or 'tax' deposits",
      "Call 1930 immediately with all UTRs and beneficiary VPAs",
      "Save Telegram/WhatsApp chat exports for cybercrime.gov.in",
    ],
    sampleMessage:
      "Work from home part-time job! Earn ₹3,000 daily by liking & subscribing on Telegram task. Guaranteed returns. Pay ₹499 registration fee upfront.",
  },
  {
    id: "utility-bills",
    title: "Electricity & Utility Bills",
    subtitle: "Power cut tonight, fake officer mobile callback",
    trapFlow: [
      "Poses as BESCOM/MSEDCL/BSES",
      "Threatens power cut tonight at 9:30 PM",
      "Directs you to call a 10-digit mobile number",
    ],
    redFlags: [
      "Personal 10-digit mobile number for 'electricity officer'",
      "Same-night disconnection threat via SMS/WhatsApp",
      "Asks to install AnyDesk/TeamViewer to 'update bill'",
    ],
    genuineSignals: [
      "DISCOMs use official portals/apps and 1912 helplines",
      "Disconnection notices follow formal billing cycles",
      "Utility boards never ask for remote-access apps",
    ],
    beforeAct: {
      doSteps: [
        "Check bill status in your official DISCOM app or UPI biller",
        "Call the official toll-free utility helpline (e.g. 1912)",
        "Block and report the sender on Chakshu",
      ],
      doNot: [
        "Never call personal 10-digit numbers in disconnection SMS",
        "Never install remote-access apps for bill updates",
      ],
    },
    afterAct: [
      "If you installed a remote app, enable Airplane Mode and uninstall it",
      "Call 1930 and your bank if any UPI/card payment was made",
      "Report the caller number on sancharsaathi.gov.in",
    ],
    sampleMessage:
      "BESCOM Alert: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill not updated. Call electricity officer 98765-43210 immediately.",
  },
  {
    id: "apps-apks",
    title: "Apps, APKs & Remote Support",
    subtitle: "AnyDesk, TeamViewer, Wedding_Invitation.apk, VPN/Accessibility",
    trapFlow: [
      "Sends APK disguised as wedding card or KYC",
      "Requests Accessibility, Device Admin, or VPN",
      "Reads OTPs and controls banking apps remotely",
    ],
    redFlags: [
      "Direct .apk file shared on WhatsApp/Telegram",
      "Support agent asks you to install AnyDesk/QuickSupport",
      "App requests Accessibility or SMS-read permissions",
    ],
    genuineSignals: [
      "Official bank apps are only on Play Store / App Store",
      "Real bank support never asks for screen-sharing",
      "Invitations and PDFs do not end in .apk",
    ],
    beforeAct: {
      doSteps: [
        "Delete any .apk received over chat without opening it",
        "Keep 'Install Unknown Apps' disabled on Android",
        "Use Google Play Protect",
      ],
      doNot: [
        "Never grant Accessibility or Device Admin to sideloaded apps",
        "Never share AnyDesk/TeamViewer codes with callers",
      ],
    },
    afterAct: [
      "Turn on Airplane Mode immediately to cut remote control",
      "Revoke Accessibility/Device Admin/VPN permissions, then uninstall the APK",
      "Change banking/email passwords from a separate clean device",
    ],
    sampleMessage:
      "You are invited! Download and open Wedding_Invitation.apk to view the venue card.",
  },
  {
    id: "phishing-links",
    title: "Phishing Links & Emails",
    subtitle: "Lookalike domains, shorteners, '@' tricks, fake support",
    trapFlow: [
      "Mimics trusted brand in subdomain or path",
      "Uses urgency or reward to force a click",
      "Harvests credentials on a lookalike login page",
    ],
    redFlags: [
      "IP-address host (http://192.168.x.x/...) or '@' trick",
      "Brand name in subdomain/path (sbi.evil.xyz)",
      "Risky TLDs (.xyz, .top, .click, .icu) or abused free hosts",
    ],
    genuineSignals: [
      "Exact official registrable domain (hdfcbank.com, rbi.org.in)",
      "Valid HTTPS on the institution's canonical domain",
      "No credential prompt from an unsolicited link",
    ],
    beforeAct: {
      doSteps: [
        "Inspect the registrable domain before clicking",
        "Navigate manually by typing the official URL or using bookmarks",
        "Paste suspicious links into VajrAstra Analyzer first",
      ],
      doNot: [
        "Never log in via links in unsolicited SMS or emails",
        "Never trust a site just because it has a padlock icon",
      ],
    },
    afterAct: [
      "Close the browser tab immediately and clear site data",
      "If you entered credentials, change passwords and freeze cards",
      "Check Downloads to ensure no .apk or executable was saved",
    ],
    sampleMessage:
      "Dear customer, click to verify your account at http://sbi.co.in@evil-login.xyz/auth",
  },
];

export function ThreatGuidePage({
  onTestInAnalyzer,
}: {
  onTestInAnalyzer: (sampleText: string) => void;
}) {
  const [selectedId, setSelectedId] = useState(ACTIVITIES[0].id);
  const [mode, setMode] = useState<"before" | "after">("before");

  const active = ACTIVITIES.find((a) => a.id === selectedId) ?? ACTIVITIES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 py-4 items-start">
      <div className="lg:col-span-4 min-w-0">
        <WindowFrame path="vajrastra://guide/activities">
          <div className="space-y-1.5">
            {ACTIVITIES.map((act) => {
              const isSelected = act.id === active.id;
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setSelectedId(act.id)}
                  className="w-full text-left px-3 py-2 min-h-[44px] rounded-lg border transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--accent)"
                      : "var(--surface-2)",
                    borderColor: isSelected ? "var(--accent)" : "var(--border)",
                    color: isSelected ? "var(--bg)" : "var(--text)",
                  }}
                >
                  <div className="text-xs font-semibold">{act.title}</div>
                  <div
                    className="text-[11px] truncate"
                    style={{
                      color: isSelected ? "var(--bg)" : "var(--text-muted)",
                      opacity: isSelected ? 0.9 : 1,
                    }}
                  >
                    {act.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </WindowFrame>
      </div>

      <div className="lg:col-span-8 min-w-0">
        <WindowFrame path={`vajrastra://guide/${active.id}`}>
          <div className="space-y-4">
            <div>
              <h1 className="text-base font-semibold">{active.title}</h1>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                {active.subtitle}
              </p>
            </div>

            {/* 1. How This Trap Works */}
            <div className="space-y-1.5">
              <div
                className="mono text-[11px] uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                How This Trap Works
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {active.trapFlow.map((step, i) => (
                  <div
                    key={i}
                    className="rounded-lg border p-2.5 text-xs"
                    style={{
                      backgroundColor: "var(--surface-2)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <span
                      className="mono text-[10px] font-bold block mb-0.5"
                      style={{ color: "var(--accent)" }}
                    >
                      {i === 0 ? "01 LURE" : i === 1 ? "02 PRESSURE" : "03 PAYLOAD"}
                    </span>
                    {step}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Scam Red Flags vs. Genuine Signals */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                className="rounded-lg border p-3 space-y-1.5"
                style={{
                  backgroundColor: "var(--recess)",
                  borderColor: "var(--risk-critical)",
                }}
              >
                <div
                  className="mono text-[11px] font-semibold uppercase"
                  style={{ color: "var(--risk-critical)" }}
                >
                  Scam Red Flags
                </div>
                <ul className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {active.redFlags.map((f, i) => (
                    <li key={i}>• {f}</li>
                  ))}
                </ul>
              </div>

              <div
                className="rounded-lg border p-3 space-y-1.5"
                style={{
                  backgroundColor: "var(--recess)",
                  borderColor: "var(--accent)",
                }}
              >
                <div
                  className="mono text-[11px] font-semibold uppercase"
                  style={{ color: "var(--accent)" }}
                >
                  Genuine Signals
                </div>
                <ul className="space-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {active.genuineSignals.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 3. Activity-Specific Guidance Toggle */}
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode("before")}
                  className="px-3 py-1.5 min-h-[44px] rounded-md border text-xs mono font-semibold"
                  style={{
                    backgroundColor:
                      mode === "before" ? "var(--accent)" : "var(--surface-2)",
                    borderColor:
                      mode === "before" ? "var(--accent)" : "var(--border)",
                    color: mode === "before" ? "var(--bg)" : "var(--text)",
                  }}
                >
                  Before You Act
                </button>
                <button
                  type="button"
                  onClick={() => setMode("after")}
                  className="px-3 py-1.5 min-h-[44px] rounded-md border text-xs mono font-semibold"
                  style={{
                    backgroundColor:
                      mode === "after"
                        ? "var(--risk-critical)"
                        : "var(--surface-2)",
                    borderColor:
                      mode === "after"
                        ? "var(--risk-critical)"
                        : "var(--border)",
                    color: mode === "after" ? "var(--bg)" : "var(--text)",
                  }}
                >
                  If You Already Acted
                </button>
              </div>

              {mode === "before" ? (
                <div
                  className="rounded-lg border p-3 space-y-2 text-xs"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    borderColor: "var(--border)",
                  }}
                >
                  <ul className="space-y-1">
                    {active.beforeAct.doSteps.map((s, i) => (
                      <li key={i}>
                        <span className="mono mr-1.5" style={{ color: "var(--accent)" }}>
                          0{i + 1}.
                        </span>
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div
                    className="pt-2 border-t space-y-1"
                    style={{ borderColor: "var(--border)", color: "var(--risk-high)" }}
                  >
                    <div className="mono text-[10px] font-bold uppercase">
                      What NOT to do
                    </div>
                    {active.beforeAct.doNot.map((d, i) => (
                      <div key={i}>• {d}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className="rounded-lg border p-3 space-y-1.5 text-xs"
                  style={{
                    backgroundColor: "var(--surface-2)",
                    borderColor: "var(--risk-critical)",
                  }}
                >
                  {active.afterAct.map((s, i) => (
                    <div key={i}>
                      <span
                        className="mono mr-1.5 font-bold"
                        style={{ color: "var(--risk-critical)" }}
                      >
                        0{i + 1}.
                      </span>
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Live Bridge CTA */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onTestInAnalyzer(active.sampleMessage)}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--bg)",
                }}
              >
                Test a Synthetic Example in Analyzer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </WindowFrame>
      </div>
    </div>
  );
}

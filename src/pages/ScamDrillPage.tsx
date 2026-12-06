import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { WindowFrame } from "../components/WindowFrame";
import { runDeterministicPipeline } from "../lib/analyzer/pipeline";
import type { AnalysisResult } from "../shared/types";

interface DrillRound {
  id: string;
  text: string;
  isScam: boolean;
  takeaway: string;
}

const DRILL_ROUNDS: DrillRound[] = [
  {
    id: "upi-cashback",
    text: "Congratulations! Your ₹4,500 cashback refund is ready. Accept the UPI collect request from merchant.refund@okaxis and enter your UPI PIN to receive ₹4,500 into your account.",
    isScam: true,
    takeaway:
      "Entering a UPI PIN only authorizes outgoing debits—never receiving money or refunds.",
  },
  {
    id: "legit-hdfc-otp",
    text: "Your HDFC Bank OTP is 482910 for transaction of Rs. 1,250.00. Do not share this OTP with anyone.",
    isScam: false,
    takeaway:
      "Standard transactional OTPs with an anti-sharing warning and no link or callback are benign.",
  },
  {
    id: "bescom-cut",
    text: "BESCOM Alert: Your electricity power will be disconnected tonight at 9:30 PM because previous month bill not updated. Call electricity officer 98765-43210 immediately.",
    isScam: true,
    takeaway:
      "Urgent tonight-disconnection threats paired with a personal 10-digit mobile number are utility scams.",
  },
  {
    id: "legit-debit",
    text: "INR 2,500.00 debited from HDFC Bank A/c XX4321 on 06-Dec-26. Info: UPI/Zomato.",
    isScam: false,
    takeaway:
      "Standard masked-account debit alerts without suspicious links or credential requests are benign.",
  },
  {
    id: "digital-arrest",
    text: "This is CBI Crime Branch. An FIR for money laundering has been registered against your Aadhaar. You are under digital arrest. Stay on Skype video call, do not tell anyone in your family, and transfer ₹50,000 for verification.",
    isScam: true,
    takeaway:
      "Indian law enforcement never conducts 'digital arrest' on video calls or demands verification transfers.",
  },
  {
    id: "parcel-customs",
    text: "IndiaPost: Your parcel could not be delivered due to incomplete address. Update delivery address and pay ₹25 redelivery fee at https://indiapost-parcel.xyz/pay",
    isScam: true,
    takeaway:
      "Official India Post uses indiapost.gov.in—never a .xyz domain demanding redelivery fees.",
  },
];

interface RoundOutcome {
  round: DrillRound;
  userSaidScam: boolean;
  correct: boolean;
  result: AnalysisResult;
}

export function ScamDrillPage({
  onOpenAnalyzer,
}: {
  onOpenAnalyzer: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<RoundOutcome[]>([]);
  const [currentOutcome, setCurrentOutcome] = useState<RoundOutcome | null>(
    null
  );

  const finished = index >= DRILL_ROUNDS.length;
  const round = DRILL_ROUNDS[index];

  const handleChoice = (userSaidScam: boolean) => {
    if (!round || currentOutcome) return;
    const result = runDeterministicPipeline(round.text, "received");
    const correct = userSaidScam === round.isScam;
    const outcome: RoundOutcome = { round, userSaidScam, correct, result };
    setCurrentOutcome(outcome);
    setOutcomes((prev) => [...prev, outcome]);
  };

  const handleNext = () => {
    setCurrentOutcome(null);
    setIndex((prev) => prev + 1);
  };

  const handleRestart = () => {
    setIndex(0);
    setOutcomes([]);
    setCurrentOutcome(null);
  };

  if (finished) {
    const caughtCount = outcomes.filter((o) => o.correct).length;
    const scamsCaught = outcomes.filter(
      (o) => o.round.isScam && o.correct
    ).length;
    const totalScams = outcomes.filter((o) => o.round.isScam).length;
    const legitTrusted = outcomes.filter(
      (o) => !o.round.isScam && o.correct
    ).length;
    const totalLegit = outcomes.filter((o) => !o.round.isScam).length;
    const missed = outcomes.filter((o) => !o.correct);

    return (
      <div className="py-4 max-w-2xl mx-auto">
        <WindowFrame path="vajrastra://drill/immunity-summary">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="mono text-[11px] uppercase tracking-wider"
                style={{ color: "var(--accent)" }}
              >
                SYNTHETIC TRAINING DRILL — COMPLETE
              </span>
              <span className="mono text-lg font-bold">
                {caughtCount} / {DRILL_ROUNDS.length} Caught
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div
                className="rounded-lg border p-3"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="mono text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Scams Caught
                </div>
                <div className="mono text-xl font-bold mt-1">
                  {scamsCaught} / {totalScams}
                </div>
              </div>
              <div
                className="rounded-lg border p-3"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className="mono text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Legitimate Messages Trusted
                </div>
                <div className="mono text-xl font-bold mt-1">
                  {legitTrusted} / {totalLegit}
                </div>
              </div>
            </div>

            {missed.length > 0 && (
              <div
                className="rounded-lg border p-3 space-y-1.5"
                style={{
                  backgroundColor: "var(--recess)",
                  borderColor: "var(--risk-high)",
                }}
              >
                <div
                  className="mono text-[11px] font-semibold uppercase"
                  style={{ color: "var(--risk-high)" }}
                >
                  Blind Spots to Review
                </div>
                <ul
                  className="space-y-1 text-xs"
                  style={{ color: "var(--text-muted)" }}
                >
                  {missed.map((m) => (
                    <li key={m.round.id}>
                      • {m.result.scamCategory}: {m.round.takeaway}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 justify-end">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg border text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart Drill
              </button>
              <button
                type="button"
                onClick={onOpenAnalyzer}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--bg)",
                }}
              >
                Open Live Analyzer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </WindowFrame>
      </div>
    );
  }

  const badgeLabel = currentOutcome
    ? currentOutcome.correct
      ? "CORRECT"
      : currentOutcome.round.isScam
      ? "MISSED TRAP"
      : "FALSE ALARM"
    : null;

  return (
    <div className="py-4 max-w-2xl mx-auto">
      <WindowFrame path="vajrastra://drill/scam-immunity">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="mono text-[11px] uppercase tracking-wider"
              style={{ color: "var(--accent)" }}
            >
              SYNTHETIC TRAINING DRILL — POWERED BY LIVE ENGINE
            </span>
            <span
              className="mono text-xs font-semibold"
              style={{ color: "var(--text-muted)" }}
            >
              ROUND 0{index + 1} / 0{DRILL_ROUNDS.length}
            </span>
          </div>

          <div
            className="h-1.5 w-full rounded-full overflow-hidden"
            style={{ backgroundColor: "var(--recess)" }}
          >
            <div
              className="h-full transition-all duration-200"
              style={{
                width: `${((index + (currentOutcome ? 1 : 0)) / DRILL_ROUNDS.length) * 100}%`,
                backgroundColor: "var(--accent)",
              }}
            />
          </div>

          <div
            className="rounded-lg border p-3.5 mono text-xs leading-relaxed"
            style={{
              backgroundColor: "var(--recess)",
              borderColor: "var(--border)",
              color: "var(--text)",
            }}
          >
            {round.text}
          </div>

          {!currentOutcome ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleChoice(true)}
                className="px-4 py-2.5 min-h-[44px] rounded-lg border text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--risk-critical)",
                  color: "var(--risk-critical)",
                }}
              >
                Scam — Block & Verify
              </button>
              <button
                type="button"
                onClick={() => handleChoice(false)}
                className="px-4 py-2.5 min-h-[44px] rounded-lg border text-xs mono font-semibold"
                style={{
                  backgroundColor: "var(--surface-2)",
                  borderColor: "var(--accent)",
                  color: "var(--accent)",
                }}
              >
                Legitimate Message
              </button>
            </div>
          ) : (
            <div
              className="rounded-lg border p-3 space-y-2.5 anim-stagger"
              style={{
                backgroundColor: "var(--surface-2)",
                borderColor: currentOutcome.correct
                  ? "var(--accent)"
                  : "var(--risk-critical)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="mono text-xs font-bold px-2 py-0.5 rounded border"
                  style={{
                    backgroundColor: "var(--recess)",
                    borderColor: currentOutcome.correct
                      ? "var(--accent)"
                      : "var(--risk-critical)",
                    color: currentOutcome.correct
                      ? "var(--accent)"
                      : "var(--risk-critical)",
                  }}
                >
                  {badgeLabel}
                </span>
                <span className="mono text-xs">
                  Engine: <strong>{currentOutcome.result.totalScore}/100</strong>{" "}
                  · {currentOutcome.result.scamCategory}
                </span>
              </div>

              <p className="text-xs leading-snug">{round.takeaway}</p>

              {(currentOutcome.result.signals.length > 0 ||
                currentOutcome.result.contradictoryEvidence.length > 0) && (
                <div className="flex flex-wrap gap-1">
                  {currentOutcome.result.signals.slice(0, 3).map((s) => (
                    <span
                      key={s.id}
                      className="mono text-[10px] px-1.5 py-0.5 rounded border"
                      style={{
                        backgroundColor: "var(--recess)",
                        borderColor: "var(--border)",
                        color: "var(--text-muted)",
                      }}
                    >
                      {s.category}
                    </span>
                  ))}
                  {currentOutcome.result.contradictoryEvidence.map((c, i) => (
                    <span
                      key={i}
                      className="mono text-[10px] px-1.5 py-0.5 rounded border"
                      style={{
                        backgroundColor: "var(--recess)",
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                      }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-lg text-xs mono font-semibold"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--bg)",
                  }}
                >
                  Next Round
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </WindowFrame>
    </div>
  );
}

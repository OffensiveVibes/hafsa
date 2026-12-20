import { Heart, ArrowDown } from "lucide-react";
import StudioDialog from "./StudioDialog";
import type { AnswerState } from "@/lib/studio";
export default function LoveLetter({
  days,
  answer,
  onClose,
  onAnswer,
}: {
  days: number;
  answer: AnswerState;
  onClose: () => void;
  onAnswer: (choice: "yes" | "alternate") => void;
}) {
  return (
    <StudioDialog
      title="A letter for Hafsa"
      onClose={onClose}
      className="letter-modal"
    >
      <div className="letter-paper">
        <div className="letter-eyebrow">
          <span /> FOR YOUR EYES ONLY <span />
        </div>
        <Heart className="letter-heart" size={25} strokeWidth={1.2} />
        <h2>
          Asalamualakum,
          <br />
          <em>Hafsa.</em>
        </h2>
        <div className="letter-date">
          OCTOBER 6, 2026 — {days} DAYS & COUNTING
        </div>
        <div className="letter-body">
          <p>
            I know what I'm about to say would not be deemed halal or acceptable
            by many people; good thing i dont gaf! But what I do care about is
            how you feel, how I make you feel, and what we can sincerely do
            together.
          </p>
          <p>
            So many things have changed since I met you{" "}
            <strong>{days} days ago</strong>, and I genuinely could not get you
            out of my head since we met in October of this year, 2026... or...
            re-met?
          </p>
          <p>
            I love your company, your humor, your energy, and your ability to
            withstand so much bs that life throws your way. Allahummabarik laha,
            you're extremely smart, stern, and resilient, one of the most
            brilliant people I've met in the past 5 years.
          </p>
          <p>
            I won't lie; I'm pretty selfish when it comes to my circles and my
            people, and I know I'm still learning you and just as much, learning
            myself. I love how we can be such different people and still work
            well together, or be willing to at least.
          </p>
          <p>
            I don't make compromises for my comfort for just anyone, but I'm more
            than willing to jump into unfamiliarity with you and learn from you
            and see things the way you do.
          </p>
          <p>
            You're just the sweetest woman out there, and I've fallen headfirst
            for you, and you helped me up. I love being around you, and I want
            to ask you...
          </p>
        </div>
        <div className="letter-question">
          <span className="handwriting">so, my sweet girl...</span>
          <h3>
            Will you be my
            <br />
            <em>Girlfriend?</em>
          </h3>
          {answer === "accepted" ? (
            <div className="already-yes">
              <Heart size={19} fill="currentColor" /> My favorite yes.{" "}
              <button className="text-button" onClick={onClose}>
                Back to our little world
              </button>
            </div>
          ) : (
            <>
              <div className="answer-buttons">
                <button
                  className="primary-button"
                  onClick={() => onAnswer("yes")}
                >
                  YES!!! <Heart size={16} />
                </button>
                <button
                  className="secondary-button"
                  onClick={() => onAnswer("alternate")}
                >
                  {answer === "try-again" ? "YES!!!" : "or no (yes kinda)"}
                </button>
              </div>
              {answer === "try-again" && (
                <p className="try-again" role="status">
                  Try again lol ♡
                </p>
              )}
            </>
          )}
        </div>
        <div className="letter-end">The only fish in my sea.</div>
      </div>
      <div className="scroll-note">
        <ArrowDown size={13} /> A little more of my affection below
      </div>
    </StudioDialog>
  );
}

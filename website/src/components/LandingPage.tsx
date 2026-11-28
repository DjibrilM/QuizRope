"use client";

import { useCallback, useState } from "react";
import {
  Activity,
  Check,
  Globe,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { Navbar, type LiveQuizBadge } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { FeaturesSpotlight } from "./FeaturesSpotlight";
import { AppTourSection } from "./AppTourSection";
import { FaqAccordion } from "./FaqAccordion";
import { OrbAvatar } from "./OrbAvatar";
import {
  COMPARE_ROWS,
  PRICING_FEATURES,
  STEPS,
  type OrbMood,
} from "@/data/landing";

export function LandingPage() {
  const [liveQuiz, setLiveQuiz] = useState<LiveQuizBadge>({
    score: 0,
    streak: 0,
    round: 1,
    totalRounds: 5,
    eventText: null,
    eventTick: 0,
    mood: "neutral",
  });

  const handleQuizEvent = useCallback(
    (payload: {
      score: number;
      streak: number;
      round: number;
      totalRounds: number;
      eventText: string;
      mood: OrbMood;
    }) => {
      setLiveQuiz((prev) => ({
        ...payload,
        eventTick: prev.eventTick + 1,
      }));
    },
    [],
  );

  return (
    <div className="min-h-screen bg-white text-[#0B0B0F]">
      <Navbar liveQuiz={liveQuiz} />

      <main>
        <HeroSection onQuizEvent={handleQuizEvent} />

        <FeaturesSpotlight />

        <AppTourSection />

        {/* UNDER THE HOOD */}
        <section
          id="under-the-hood"
          className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
        >
          <div className="max-w-[920px] mx-auto px-4 sm:px-6">
            <div className="font-hand text-[13.5px] tracking-[0.16em] uppercase text-[#0B0B0F] mb-3.5">
              UNDER THE HOOD
            </div>
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
              Playful on screen.
              <br />
              Thoughtful underneath.
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-7 mt-13 text-center">
              <div>
                <ShieldCheck
                  className="w-6 h-6 text-[#0B0B0F] mx-auto mb-3.5"
                  strokeWidth={2}
                />
                <h3 className="text-[14.5px] font-bold mb-2">
                  Parent-safe by design
                </h3>
                <p className="text-[13px] text-[#686B78] leading-[1.55]">
                  Kids get a clean distraction-free mode while parents keep full
                  control, with biometric or passcode protection for profile
                  actions.
                </p>
              </div>
              <div>
                <TrendingUp
                  className="w-6 h-6 text-[#0B0B0F] mx-auto mb-3.5"
                  strokeWidth={2}
                />
                <h3 className="text-[14.5px] font-bold mb-2">
                  Honest analytics
                </h3>
                <p className="text-[13px] text-[#686B78] leading-[1.55]">
                  Timeouts count accurately, response speed is weighted by
                  question count, and reports spot rushing vs. conceptual gaps.
                </p>
              </div>
              <div>
                <Globe
                  className="w-6 h-6 text-[#0B0B0F] mx-auto mb-3.5"
                  strokeWidth={2}
                />
                <h3 className="text-[14.5px] font-bold mb-2">
                  10 languages, native math
                </h3>
                <p className="text-[13px] text-[#686B78] leading-[1.55]">
                  Full RTL support and crisp rendered equations across English,
                  Arabic, Spanish, French, Hindi, Bengali, Japanese, Portuguese,
                  Russian &amp; Chinese.
                </p>
              </div>
              <div>
                <Activity
                  className="w-6 h-6 text-[#0B0B0F] mx-auto mb-3.5"
                  strokeWidth={2}
                />
                <h3 className="text-[14.5px] font-bold mb-2">
                  60fps living buddy
                </h3>
                <p className="text-[13px] text-[#686B78] leading-[1.55]">
                  An expressive GPU-lit orb companion with 22 real-time moods
                  that celebrates streaks and gently coaches after missed
                  questions.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* GET STARTED IN THREE STEPS */}
        <section
          id="steps"
          className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
        >
          <div className="max-w-[920px] mx-auto px-4 sm:px-6">
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
              Get started in three steps.
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-11 text-left">
              {STEPS.map((step, i) => (
                <div
                  key={step.num}
                  className="surface-card bg-[#FAFAFA] rounded-[22px] p-6"
                >
                  <span className="w-[26px] h-[26px] rounded-full bg-[#0B0B0F] text-white text-[12.5px] font-bold inline-flex items-center justify-center mb-4">
                    {i + 1}
                  </span>
                  <h3 className="text-[15.5px] font-bold mb-2">{step.title}</h3>
                  <p className="text-[13.5px] text-[#686B78] leading-[1.6]">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHAT QUIZROPE IS (COMPARISON TABLE) */}
        <section
          id="what-it-is"
          className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
        >
          <div className="max-w-[920px] mx-auto px-4 sm:px-6">
            <div className="font-hand text-[13.5px] tracking-[0.16em] uppercase text-[#0B0B0F] mb-3.5">
              WHAT QUIZROPE IS
            </div>
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
              A real study partner,
              <br />
              not just another screen.
            </h2>
            <p className="text-[#686B78] text-[15.5px] leading-[1.6] max-w-[520px] mx-auto mt-3.5">
              QuizRope pairs photo-based AI tutoring with game-night quiz
              battles and parent visibility — built so kids actually understand
              the steps instead of copying an answer.
            </p>

            <div className="mt-10 border border-[#EAECEF] rounded-[22px] overflow-x-auto overscroll-x-contain bg-white">
              <table className="w-full min-w-[560px] border-collapse text-left text-[13.5px]">
                <thead>
                  <tr className="bg-[#FCFCFD] border-b border-[#EAECEF]">
                    <th className="py-4 px-5 text-[12.5px] font-bold text-[#0B0B0F] w-[18%]" />
                    <th className="py-4 px-5 text-[12.5px] font-bold text-[#0B0B0F]">
                      QuizRope
                    </th>
                    <th className="py-4 px-5 text-[12.5px] font-bold text-[#0B0B0F]">
                      Generic quiz apps
                    </th>
                    <th className="py-4 px-5 text-[12.5px] font-bold text-[#0B0B0F]">
                      Raw AI chatbots
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((row, idx) => (
                    <tr
                      key={row.label}
                      className={
                        idx < COMPARE_ROWS.length - 1
                          ? "border-b border-[#EAECEF]"
                          : ""
                      }
                    >
                      <td className="py-4 px-5 font-bold text-[#0B0B0F] align-top">
                        {row.label}
                      </td>
                      <td className="py-4 px-5 font-medium text-[#0B0B0F] align-top">
                        {row.quizrope}
                      </td>
                      <td className="py-4 px-5 text-[#686B78] align-top">
                        {row.generic}
                      </td>
                      <td className="py-4 px-5 text-[#686B78] align-top">
                        {row.chatbots}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* CURRENTLY FREE */}
        <section
          id="free"
          className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
        >
          <div className="max-w-[920px] mx-auto px-4 sm:px-6">
            <div className="font-hand text-[13.5px] tracking-[0.16em] uppercase text-[#0B0B0F] mb-3.5">
              CURRENTLY FREE
            </div>
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
              Free for your whole family.
            </h2>
            <p className="text-[#686B78] text-[15.5px] leading-[1.6] max-w-[520px] mx-auto mt-3.5">
              QuizRope is completely free right now — no subscription, no credit
              card, and no ads. Every feature is unlocked from day one.
            </p>

            <div className="surface-card max-w-[720px] mx-auto mt-10 bg-white rounded-[24px] sm:rounded-[28px] p-5 sm:p-7 md:p-9 text-left">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 sm:pb-6 mb-6 sm:mb-7 border-b border-[#EAECEF]">
                <span className="bg-[#0B0B0F] text-white text-[10.5px] font-bold tracking-[0.08em] uppercase px-3 py-1 rounded-full">
                  FREE ACCESS
                </span>
                <span className="text-[13px] text-[#686B78] font-medium">
                  All children &amp; linked devices included
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-7 sm:gap-8 items-center">
                <div>
                  <div className="flex items-baseline gap-1 mb-2.5">
                    <span className="text-[24px] font-bold self-start mt-2">
                      $
                    </span>
                    <span className="font-display text-[56px] font-extrabold tracking-[-0.04em] leading-none">
                      0
                    </span>
                    <span className="text-[15px] text-[#9A9DA9] font-medium ml-1.5">
                      currently free
                    </span>
                  </div>
                  <p className="text-[13.5px] text-[#686B78] mb-5 leading-[1.55]">
                    Unlimited quiz matches, all 5 subjects, AI homework
                    assistance, and full parent analytics — no credit card
                    required.
                  </p>
                  <a
                    href="#install"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0B0F] text-white font-semibold text-[14.5px] pl-[22px] pr-6 py-3.5 border border-transparent shadow-[0_8px_22px_rgba(11,11,15,0.18)] hover:bg-[#1D1D26] hover:-translate-y-0.5 transition-all"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 814 1000"
                      className="w-[14px] h-[17px] -mt-[2px] shrink-0"
                      fill="currentColor"
                    >
                      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 790.7 0 663 0 541.8c0-207.5 135.4-317.3 269-317.3 70.1 0 128.4 46.4 172.5 46.4 42.8 0 109.6-49 192.5-49 30.8 0 108.2 2.6 154.1 119zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z" />
                    </svg>
                    Install now
                  </a>
                </div>

                <ul className="flex flex-col gap-3">
                  {PRICING_FEATURES.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[13.5px] text-[#0B0B0F] font-medium"
                    >
                      <span className="w-[18px] h-[18px] rounded-full bg-[#0B0B0F] text-white inline-flex items-center justify-center shrink-0 mt-[1px]">
                        <Check
                          className="w-2.5 h-2.5"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="surface-card max-w-[720px] mx-auto mt-3.5 bg-[#FAFAFA] rounded-[20px] px-5 sm:px-6 py-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
              <div>
                <h4 className="text-[14.5px] font-bold mb-0.5">
                  No account required to get started
                </h4>
                <p className="text-[13px] text-[#686B78]">
                  Start in Guest Mode on iPhone or iPad — your progress imports
                  seamlessly when you link to a parent later.
                </p>
              </div>
              <a
                href="#install"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#0B0B0F] text-white font-semibold text-[13.5px] px-5 py-2.5 whitespace-nowrap hover:bg-[#1D1D26] transition-colors"
              >
                Start in Guest Mode
              </a>
            </div>
          </div>
        </section>

        <FaqAccordion />

        {/* MAKER NOTE */}
        <section className="py-18 border-t border-[#EAECEF] text-center">
          <div className="max-w-[920px] mx-auto px-6">
            <div className="font-hand text-[15px] tracking-[0.12em] text-[#0B0B0F] mb-5">
              the maker
            </div>
            <div className="max-w-[520px] mx-auto flex items-start gap-4 text-left">
              <OrbAvatar size={54} mood="neutral" />
              <div>
                <h4 className="text-[15px] font-bold mb-1">
                  Built for calmer homework nights 👋
                </h4>
                <p className="text-[13.5px] text-[#686B78] leading-[1.6]">
                  QuizRope started from a simple idea: kids learn way faster
                  when practice feels playful and explanations actually make
                  sense — and parents shouldn’t have to guess where they’re
                  stuck. Have feedback or ideas?{" "}
                  <a
                    href="mailto:hello@quizrope.app"
                    className="text-[#6C5CE7] underline underline-offset-[3px]"
                  >
                    Say hello by email
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM GRADIENT CTA BAND WITH TOP NOTCH */}
        <section
          id="install"
          className="mesh-bg py-[88px] px-6 text-center relative"
        >
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 flex flex-col items-center pointer-events-none"
          >
            <div className="w-full h-[4px] bg-[#0A0A0D]" />
            <div className="inline-flex items-start">
              <svg
                width="13"
                height="13"
                viewBox="0 0 13 13"
                fill="none"
                className="shrink-0 -mr-px -mt-px text-[#0A0A0D]"
              >
                <path
                  d="M0 0 H13 V13 H12 C12 6.373 6.627 1 0 1 Z"
                  fill="currentColor"
                />
              </svg>
              <div className="w-[112px] h-[22px] bg-[#0A0A0D] rounded-b-[14px]" />
              <svg
                width="13"
                height="13"
                viewBox="0 0 13 13"
                fill="none"
                className="shrink-0 -ml-px -mt-px text-[#0A0A0D]"
              >
                <path
                  d="M13 0 H0 V13 H1 C1 6.373 6.373 1 13 1 Z"
                  fill="currentColor"
                />
              </svg>
            </div>
          </div>
          <div className="relative z-10 max-w-[640px] mx-auto">
            <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
              Turn study time into game night.
            </h2>
            <p className="mt-2.5 text-[14.5px] text-[#0F0F19]/65">
              Currently free on iOS · 10 languages · Instant Guest Mode
            </p>
            <div className="mt-6 flex justify-center">
              <a
                href="#free"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0B0B0F] font-semibold text-[15px] pl-[26px] pr-7 py-3.5 border border-transparent shadow-[0_0_0_1px_rgba(11,11,15,0.06),0_10px_28px_rgba(15,15,30,0.09)] hover:-translate-y-0.5 transition-all"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 814 1000"
                  className="w-[15px] h-[18px] -mt-[2px] shrink-0"
                  fill="currentColor"
                >
                  <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 790.7 0 663 0 541.8c0-207.5 135.4-317.3 269-317.3 70.1 0 128.4 46.4 172.5 46.4 42.8 0 109.6-49 192.5-49 30.8 0 108.2 2.6 154.1 119zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z" />
                </svg>
                Install for iOS
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="py-11 px-6 text-center bg-white">
        <div className="text-[12px] text-[#9A9DA9] tracking-[0.06em] mb-2.5">
          © 2026{" "}
          <strong className="font-brand text-[#0B0B0F] text-[14px] tracking-[0.05em] mx-1">
            QUIZROPE
          </strong>{" "}
          FOR IOS
        </div>
        <div className="inline-flex gap-4.5 text-[11px] font-semibold tracking-[0.1em] uppercase text-[#9A9DA9]">
          <a href="#features" className="hover:text-[#0B0B0F] transition-colors">
            Features
          </a>
          <a href="#free" className="hover:text-[#0B0B0F] transition-colors">
            Free
          </a>
          <a href="#faq" className="hover:text-[#0B0B0F] transition-colors">
            FAQ
          </a>
        </div>
      </footer>
    </div>
  );
}

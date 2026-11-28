"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BatteryFull,
  CheckCircle2,
  RotateCcw,
  Wifi,
  XCircle,
} from "lucide-react";
import { HERO_MATH_QUESTIONS, type OrbMood } from "@/data/landing";
import { useSectionActive } from "@/hooks/useSectionActive";
import { MathText } from "./MathText";
import { OrbAvatar } from "./OrbAvatar";

interface HeroSectionProps {
  onQuizEvent: (payload: {
    score: number;
    streak: number;
    round: number;
    totalRounds: number;
    eventText: string;
    mood: OrbMood;
  }) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];
const ROUND_SECONDS = 30;
const AUTO_THINK_DELAY_MS = 750;
const AUTO_FOCUS_DELAY_MS = 1650;
const AUTO_CLICK_DELAY_MS = 2350;
const AUTO_ADVANCE_DELAY_MS = 1950;

const POKE_MOODS: OrbMood[] = ["joy", "wink", "curious", "thinking"];

const CORRECT_ENCOURAGEMENTS = [
  "Clean solve! Nice work.",
  "Spot on! Keep going.",
  "Nailed it! Great focus.",
  "Back on track!",
];

const WRONG_ENCOURAGEMENTS = [
  "Close! Try the next one.",
  "Almost — you’ve got this!",
];

const POKE_ENCOURAGEMENTS = [
  "You’ve got this!",
  "Let’s ace this round!",
  "Looking sharp today!",
  "We make a great team!",
];

interface SpeechState {
  text: string;
  tone: "neutral" | "joy" | "coach";
  id: number;
}

// Demo auto-picks: 3 correct, 1 playful miss (shows recovery), then correct
const AUTO_PICK_INDICES = [1, 1, 1, 0, 2];

const QUESTION_EASE = [0.22, 1, 0.36, 1] as const;

// Subtle radial micro-particles for joyful celebration around the Orb
const JOY_SPARKS = [
  { x: -58, y: -44, size: 5, color: "#34D399" },
  { x: 60, y: -40, size: 4, color: "#C4B5FD" },
  { x: -66, y: 12, size: 4, color: "#42FAFE" },
  { x: 66, y: 16, size: 5, color: "#34D399" },
  { x: -34, y: -62, size: 3.5, color: "#FFFFFF" },
  { x: 38, y: -60, size: 4, color: "#FBBF24" },
];

// Vertical Y offset (%) inside the quiz card for the simulated macOS pointer on options A–D
const OPTION_CURSOR_Y_PCT = [61, 72.5, 84, 94.5];

const CircularTimer = memo(function CircularTimer({
  timeRemaining,
  maxTime,
}: {
  timeRemaining: number;
  maxTime: number;
}) {
  const size = 34;
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, timeRemaining / maxTime));
  const dashOffset = circumference * (1 - progress);
  const strokeColor =
    timeRemaining <= 6
      ? "#EF4444"
      : timeRemaining <= 14
        ? "#FBBF24"
        : "#6C5CE7";

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${timeRemaining} seconds remaining`}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#261F36"
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset,stroke] duration-500 ease-linear"
        />
      </svg>
      <span
        className={`absolute text-[11.5px] font-extrabold tabular-nums ${
          timeRemaining <= 5 ? "text-[#EF4444]" : "text-[#F9FAFB]"
        }`}
      >
        {timeRemaining}
      </span>
    </div>
  );
});

export const HeroSection = memo(function HeroSection({
  onQuizEvent,
}: HeroSectionProps) {
  const [mood, setMood] = useState<OrbMood>("neutral");
  const [questionIdx, setQuestionIdx] = useState(0);
  const [aimingIdx, setAimingIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [scorePopKey, setScorePopKey] = useState(0);
  const [lastPoints, setLastPoints] = useState(10);
  const [timeRemaining, setTimeRemaining] = useState(ROUND_SECONDS);
  const [roundHistory, setRoundHistory] = useState<
    Array<"correct" | "wrong" | null>
  >(() => Array(HERO_MATH_QUESTIONS.length).fill(null));

  const [blinking, setBlinking] = useState(false);
  const [joyTick, setJoyTick] = useState(0);
  const [oopsTick, setOopsTick] = useState(0);
  const [userHoveringStage, setUserHoveringStage] = useState(false);
  const [mouseGaze, setMouseGaze] = useState({ x: 0, y: 0 });
  const [autoGaze, setAutoGaze] = useState({ x: 4, y: -2 });
  const [cursorPressing, setCursorPressing] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);
  const [speech, setSpeech] = useState<SpeechState | null>({
    text: "You’ve got this!",
    tone: "neutral",
    id: 1,
  });

  const headerRef = useRef<HTMLElement>(null);
  const orbWrapRef = useRef<HTMLDivElement>(null);
  const pokeIdxRef = useRef(0);
  const correctSpeechIdxRef = useRef(0);
  const wrongSpeechIdxRef = useRef(0);
  const speechIdRef = useRef(1);
  const moodResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSectionActive = useSectionActive(headerRef);

  const currentQuestion = HERO_MATH_QUESTIONS[questionIdx];
  const totalRounds = HERO_MATH_QUESTIONS.length;
  const hasAnswered = selectedIdx !== null;
  const activeGaze = userHoveringStage ? mouseGaze : autoGaze;

  const showSpeech = useCallback(
    (text: string, tone: SpeechState["tone"], durationMs = 1750) => {
      speechIdRef.current += 1;
      setSpeech({ text, tone, id: speechIdRef.current });
      if (speechResetRef.current) clearTimeout(speechResetRef.current);
      if (durationMs > 0) {
        speechResetRef.current = setTimeout(() => setSpeech(null), durationMs);
      }
    },
    [],
  );

  const setLocalMood = useCallback((nextMood: OrbMood, autoResetMs = 0) => {
    setMood(nextMood);
    if (moodResetRef.current) clearTimeout(moodResetRef.current);
    if (autoResetMs > 0) {
      moodResetRef.current = setTimeout(() => setMood("neutral"), autoResetMs);
    }
  }, []);

  useEffect(() => {
    // Auto-clear the initial greeting shortly before the first answer picks
    speechResetRef.current = setTimeout(() => setSpeech(null), 1650);
    return () => {
      if (moodResetRef.current) clearTimeout(moodResetRef.current);
      if (speechResetRef.current) clearTimeout(speechResetRef.current);
    };
  }, []);

  useEffect(() => {
    if (mood === "joy") setJoyTick((n) => n + 1);
    if (mood === "error") setOopsTick((n) => n + 1);
  }, [mood]);

  useEffect(() => {
    if (!isSectionActive) return;
    const id = setInterval(() => {
      if (mood === "joy" || mood === "error") return;
      setBlinking(true);
      setTimeout(() => setBlinking(false), 130);
    }, 3600);
    return () => clearInterval(id);
  }, [mood, isSectionActive]);

  // Countdown tick while a question is awaiting an answer (paused off-screen)
  useEffect(() => {
    if (!isSectionActive || hasAnswered || timeRemaining <= 0) return;
    const id = setTimeout(() => setTimeRemaining((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [isSectionActive, timeRemaining, hasAnswered]);

  const applyAnswer = useCallback(
    (idx: number, isUserInteraction: boolean) => {
      if (hasAnswered) return;
      setAimingIdx(null);
      setSelectedIdx(idx);
      setAutoGaze({ x: 0, y: 0 });

      const right = idx === currentQuestion.correctIndex;
      setRoundHistory((prev) => {
        const next = [...prev];
        next[questionIdx] = right ? "correct" : "wrong";
        return next;
      });

      if (right) {
        const nextStreak = streak + 1;
        const points = nextStreak >= 2 ? 15 : 10;
        const nextScore = score + points;
        setLastPoints(points);
        setScore(nextScore);
        setStreak(nextStreak);
        setScorePopKey((k) => k + 1);
        setLocalMood("joy", AUTO_ADVANCE_DELAY_MS - 150);
        const joyLine =
          nextStreak >= 3
            ? `${nextStreak}x streak! Unstoppable!`
            : nextStreak === 2
              ? "2x streak! On fire!"
              : CORRECT_ENCOURAGEMENTS[
                  correctSpeechIdxRef.current++ % CORRECT_ENCOURAGEMENTS.length
                ];
        showSpeech(joyLine, "joy", AUTO_ADVANCE_DELAY_MS - 150);
        if (isUserInteraction) {
          onQuizEvent({
            score: nextScore,
            streak: nextStreak,
            round: questionIdx + 1,
            totalRounds,
            eventText:
              nextStreak >= 2
                ? `${nextStreak}x Streak! +${points}`
                : `Correct! +${points} pts`,
            mood: "joy",
          });
        }
      } else {
        setStreak(0);
        setLocalMood("error", AUTO_ADVANCE_DELAY_MS - 150);
        const coachLine =
          WRONG_ENCOURAGEMENTS[
            wrongSpeechIdxRef.current++ % WRONG_ENCOURAGEMENTS.length
          ];
        showSpeech(coachLine, "coach", AUTO_ADVANCE_DELAY_MS - 150);
        if (isUserInteraction) {
          onQuizEvent({
            score,
            streak: 0,
            round: questionIdx + 1,
            totalRounds,
            eventText: "Good try!",
            mood: "error",
          });
        }
      }
    },
    [
      hasAnswered,
      currentQuestion.correctIndex,
      streak,
      score,
      questionIdx,
      totalRounds,
      setLocalMood,
      showSpeech,
      onQuizEvent,
    ],
  );

  // Realistic choreographed auto-loop: Orb reads equation -> thinks -> glances at option as cursor glides & clicks
  useEffect(() => {
    if (!isSectionActive || hasAnswered) return;
    const autoPick =
      AUTO_PICK_INDICES[questionIdx] ?? currentQuestion.correctIndex;

    // Immediately glance right toward the math board as new question enters
    setAutoGaze({ x: 5, y: -2 });

    const thinkTimer = setTimeout(() => {
      setLocalMood("thinking", 850);
      setAutoGaze({ x: 4.5, y: -1.5 });
    }, AUTO_THINK_DELAY_MS);

    const focusTimer = setTimeout(() => {
      setAimingIdx(autoPick);
      setLocalMood("curious", 650);
      setAutoGaze({ x: 5.5, y: 1 + autoPick * 1.1 });
    }, AUTO_FOCUS_DELAY_MS);

    const pressTimer = setTimeout(() => {
      setCursorPressing(true);
      setRippleKey((k) => k + 1);
    }, AUTO_CLICK_DELAY_MS - 120);

    const pickTimer = setTimeout(() => {
      setCursorPressing(false);
      applyAnswer(autoPick, false);
    }, AUTO_CLICK_DELAY_MS);

    return () => {
      clearTimeout(thinkTimer);
      clearTimeout(focusTimer);
      clearTimeout(pressTimer);
      clearTimeout(pickTimer);
    };
  }, [
    isSectionActive,
    hasAnswered,
    questionIdx,
    currentQuestion.correctIndex,
    applyAnswer,
    setLocalMood,
  ]);

  // Auto-advance loop (paused off-screen; wraps seamlessly back to Round 1)
  useEffect(() => {
    if (!isSectionActive || !hasAnswered) return;
    const id = setTimeout(() => {
      const nextIdx = (questionIdx + 1) % totalRounds;
      setQuestionIdx(nextIdx);
      setAimingIdx(null);
      setSelectedIdx(null);
      setTimeRemaining(ROUND_SECONDS);
      if (nextIdx === 0) {
        setScore(0);
        setStreak(0);
        setRoundHistory(Array(totalRounds).fill(null));
      }
    }, AUTO_ADVANCE_DELAY_MS);
    return () => clearTimeout(id);
  }, [isSectionActive, hasAnswered, questionIdx, totalRounds]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!userHoveringStage) setUserHoveringStage(true);
    const el = orbWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    setMouseGaze({
      x: Math.max(-7, Math.min(7, (e.clientX - cx) / 28)),
      y: Math.max(-5, Math.min(5, (e.clientY - cy) / 28)),
    });
  };

  const handleMouseLeave = () => {
    setUserHoveringStage(false);
    setMouseGaze({ x: 0, y: 0 });
  };

  const handlePoke = () => {
    const idx = pokeIdxRef.current++;
    const nextMood = POKE_MOODS[idx % POKE_MOODS.length];
    setLocalMood(nextMood, 1800);
    showSpeech(
      POKE_ENCOURAGEMENTS[idx % POKE_ENCOURAGEMENTS.length],
      nextMood === "joy" ? "joy" : "neutral",
      1800,
    );
  };

  const handleReset = useCallback(() => {
    setQuestionIdx(0);
    setAimingIdx(null);
    setSelectedIdx(null);
    setScore(0);
    setStreak(0);
    setTimeRemaining(ROUND_SECONDS);
    setRoundHistory(Array(totalRounds).fill(null));
    setLocalMood("neutral", 0);
    showSpeech("Fresh round — let’s go!", "neutral", 1500);
  }, [setLocalMood, showSpeech, totalRounds]);

  const getOptionVariant = (idx: number): "default" | "correct" | "wrong" => {
    if (!hasAnswered) return "default";
    if (idx === currentQuestion.correctIndex) return "correct";
    if (idx === selectedIdx) return "wrong";
    return "default";
  };

  const targetCursorIdx =
    aimingIdx !== null
      ? aimingIdx
      : selectedIdx !== null
        ? selectedIdx
        : null;

  const orbAmbientColor =
    mood === "joy"
      ? "rgba(52, 211, 153, 0.28)"
      : mood === "error"
        ? "rgba(232, 93, 117, 0.28)"
        : "rgba(108, 92, 231, 0.24)";

  const quizStageInner = (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full h-full px-2.5 sm:px-4 lg:px-6 pt-10 pb-3 md:py-2.5 lg:py-3.5 text-white relative overflow-hidden grid grid-cols-1 md:grid-cols-[190px_1fr] lg:grid-cols-[225px_1fr] gap-3 md:gap-4 lg:gap-5 items-center text-left"
    >
      {/* Subtle diagonal Retina display glass sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            "linear-gradient(125deg, rgba(255,255,255,0.038) 0%, rgba(255,255,255,0.01) 26%, rgba(255,255,255,0) 46%)",
        }}
      />

      {/* Ambient reactive light aura behind Orb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 w-[290px] h-[290px] transition-all duration-500"
        style={{
          background: `radial-gradient(circle, ${orbAmbientColor} 0%, rgba(108, 92, 231, 0) 70%)`,
        }}
      />

      {/* Left: Living Orb Companion with AI Encouragement Speech Bubble, Joy Micro-Sparks & Reactive Ambient Glow */}
      <div className="flex flex-col items-center justify-center relative z-30">
        <div className="relative flex items-center justify-center">
          {/* AI Mascot Speech Bubble — floats above Orb on desktop, below Orb on mobile (zero layout shift) */}
          <div className="pointer-events-none absolute top-full mt-1 md:top-auto md:mt-0 md:bottom-full md:mb-3 left-1/2 -translate-x-1/2 z-40">
            <AnimatePresence mode="wait">
              {speech && (
                <motion.div
                  key={speech.id}
                  initial={{ opacity: 0, y: 6, scale: 0.9, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, scale: 0.92, filter: "blur(5px)" }}
                  transition={{ duration: 0.24, ease: QUESTION_EASE }}
                  className="relative"
                >
                  {/* Mobile upward speech-bubble tail pointing up at Orb */}
                  <svg
                    aria-hidden="true"
                    width="14"
                    height="7"
                    viewBox="0 0 14 7"
                    fill="none"
                    className="md:hidden mx-auto -mb-px block"
                  >
                    <path
                      d="M1 7 C4.5 7 5.8 1.5 7 1 C8.2 1.5 9.5 7 13 7 Z"
                      fill="#231C33"
                    />
                    <path
                      d="M1 7 C4.5 7 5.8 1.5 7 1 C8.2 1.5 9.5 7 13 7"
                      stroke={
                        speech.tone === "joy"
                          ? "rgba(52, 211, 153, 0.34)"
                          : speech.tone === "coach"
                            ? "rgba(232, 93, 117, 0.36)"
                            : "rgba(255, 255, 255, 0.16)"
                      }
                      strokeWidth="1"
                    />
                  </svg>

                  <div
                    className={`relative rounded-[14px] px-3 py-1.5 bg-[#231C33] text-[11.5px] font-semibold leading-tight text-[#F9FAFB] whitespace-nowrap border shadow-[0_10px_24px_rgba(4,3,12,0.5)] ${
                      speech.tone === "joy"
                        ? "border-[#34D399]/35"
                        : speech.tone === "coach"
                          ? "border-[#E85D75]/35"
                          : "border-white/[0.15]"
                    }`}
                  >
                    {speech.text}
                  </div>

                  {/* Desktop downward speech-bubble tail pointing down at Orb */}
                  <svg
                    aria-hidden="true"
                    width="14"
                    height="7"
                    viewBox="0 0 14 7"
                    fill="none"
                    className="hidden md:block mx-auto -mt-px"
                  >
                    <path
                      d="M1 0 C4.5 0 5.8 5.5 7 6 C8.2 5.5 9.5 0 13 0 Z"
                      fill="#231C33"
                    />
                    <path
                      d="M1 0 C4.5 0 5.8 5.5 7 6 C8.2 5.5 9.5 0 13 0"
                      stroke={
                        speech.tone === "joy"
                          ? "rgba(52, 211, 153, 0.34)"
                          : speech.tone === "coach"
                            ? "rgba(232, 93, 117, 0.36)"
                            : "rgba(255, 255, 255, 0.16)"
                      }
                      strokeWidth="1"
                    />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative flex items-center justify-center scale-[0.72] sm:scale-[0.82] md:scale-100 -my-4 sm:-my-2 md:my-0">
            {/* Subtle celebratory sparks on correct answer */}
            <AnimatePresence>
              {mood === "joy" && (
                <div
                  key={`sparks-${joyTick}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {JOY_SPARKS.map((sp, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0 }}
                      animate={{
                        opacity: 0,
                        scale: 1,
                        x: sp.x,
                        y: sp.y,
                      }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: 0.62,
                        delay: i * 0.02,
                        ease: QUESTION_EASE,
                      }}
                      className="absolute rounded-full"
                      style={{
                        width: sp.size,
                        height: sp.size,
                        backgroundColor: sp.color,
                      }}
                    />
                  ))}
                </div>
              )}
            </AnimatePresence>

            <div
              ref={orbWrapRef}
              key={
                mood === "joy"
                  ? `joy-${joyTick}`
                  : mood === "error"
                    ? `oops-${oopsTick}`
                    : "orb"
              }
              onClick={handlePoke}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") handlePoke();
              }}
              aria-label="Interactive QuizRope mascot"
              style={{
                animationPlayState: isSectionActive ? "running" : "paused",
              }}
              className={`cursor-pointer relative z-10 ${
                mood === "joy"
                  ? "orb-joy-bounce"
                  : mood === "error"
                    ? "orb-oops-shake"
                    : "orb-float"
              }`}
            >
              <OrbAvatar
                size={128}
                mood={mood}
                blinking={blinking}
                gaze={activeGaze}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right: Authentic QuizRope In-App Solo Quiz — concentric outer (inner + pad + 1px border) */}
      <div className="relative z-10 surface-dark-panel bg-[#120F1C]/95 rounded-[23px] sm:rounded-[25px] p-2.5 sm:p-3 flex flex-col justify-between md:h-full md:max-h-[380px] min-w-0">
        {/* App Top HUD */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            title="Restart round"
            aria-label="Restart round"
            className="w-[28px] h-[28px] sm:w-[30px] sm:h-[30px] rounded-full bg-[#161221] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.18)] inline-flex items-center justify-center text-[#9CA3AF] hover:text-white transition-all cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
          </button>

          {/* Center Round Pill + 5-dot Progress Trail */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#161221] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.08)] rounded-full py-0.5 pl-1 pr-2.5 sm:pr-3 min-w-0">
            <OrbAvatar size={20} mood={mood} blinking={blinking} />
            <span className="text-[10.5px] sm:text-[11px] font-bold text-[#9CA3AF] whitespace-nowrap tabular-nums">
              Round {questionIdx + 1} / {totalRounds}
            </span>
            <span
              aria-hidden="true"
              className="hidden sm:inline-flex items-center gap-1 pl-1 border-l border-white/[0.08]"
            >
              {roundHistory.map((status, i) => (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                    status === "correct"
                      ? "bg-[#34D399]"
                      : status === "wrong"
                        ? "bg-[#EF4444]"
                        : i === questionIdx
                          ? "bg-white"
                          : "bg-white/20"
                  }`}
                />
              ))}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <CircularTimer
              timeRemaining={timeRemaining}
              maxTime={ROUND_SECONDS}
            />
            <div className="relative inline-flex items-baseline gap-1 sm:gap-1.5 bg-[#161221] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.08)] rounded-full px-2 sm:px-2.5 py-1">
              {scorePopKey > 0 && (
                <span
                  key={scorePopKey}
                  className="animate-score-pop pointer-events-none absolute -top-3 right-2 text-[11px] font-black text-[#34D399]"
                >
                  +{lastPoints}
                </span>
              )}
              <span className="hidden sm:inline text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#6E6480]">
                SCORE
              </span>
              <span className="sm:hidden text-[9px] font-bold uppercase tracking-[0.06em] text-[#6E6480]">
                PTS
              </span>
              <span className="relative inline-block overflow-hidden h-[17px] leading-[17px] min-w-[20px] text-right">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={score}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.24, ease: QUESTION_EASE }}
                    className="inline-block text-[13.5px] font-black text-[#F9FAFB] tabular-nums"
                  >
                    {score}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </div>
        </div>

        {/* Dark-Tone Board Question + Staggered Options */}
        <div className="flex flex-col justify-between flex-1 pt-2 min-h-0 gap-2">
          {/* Dark Board Panel — concentric 12px inner radius, shadow ring + transparent border */}
          <div className="dark-board-surface rounded-[12px] flex-1 min-h-[96px] sm:min-h-[104px] px-3 sm:px-4 py-2.5 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                transition={{ duration: 0.24, ease: QUESTION_EASE }}
                className="w-full flex flex-col items-center justify-center gap-2 lg:gap-2.5"
              >
                <div className="quiz-math text-center text-[12.5px] lg:text-[13.5px] font-medium text-white/75 leading-snug">
                  <MathText>{currentQuestion.prompt}</MathText>
                </div>
                <div className="quiz-equation-math w-full text-center text-white font-bold overflow-x-auto no-scrollbar py-1">
                  <MathText>{currentQuestion.equation}</MathText>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Staggered Full-Width Solo Pills */}
          <div className="flex flex-col gap-1.5 shrink-0">
            {currentQuestion.options.map((optMarkdown, idx) => {
              const variant = getOptionVariant(idx);
              const isAiming = !hasAnswered && aimingIdx === idx;
              const isDimmed = hasAnswered && variant === "default";

              const pillClasses =
                variant === "correct"
                  ? "bg-[#34D399]/[0.14] border-[#34D399]/50 text-[#34D399] animate-option-pop"
                  : variant === "wrong"
                    ? "bg-[#EF4444]/[0.14] border-[#EF4444]/50 text-[#EF4444] animate-option-shake"
                    : isAiming
                      ? "bg-white/[0.1] border-white/35 text-white"
                      : "bg-[#1A1520] border-white/[0.07] text-[#F9FAFB] hover:bg-white/[0.07] hover:border-white/20";

              const ballClasses =
                variant === "correct"
                  ? "bg-[#34D399]/[0.22] text-[#34D399]"
                  : variant === "wrong"
                    ? "bg-[#EF4444]/[0.22] text-[#EF4444]"
                    : isAiming
                      ? "bg-white text-[#0D0B14]"
                      : "bg-[#241D2E] text-[#9CA3AF]";

              return (
                <motion.button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => applyAnswer(idx, true)}
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{
                    opacity: isDimmed ? 0.38 : 1,
                    y: 0,
                    scale: isAiming
                      ? cursorPressing
                        ? 0.988
                        : 1.008
                      : 1,
                  }}
                  transition={{
                    duration: 0.2,
                    delay: hasAnswered ? 0 : idx * 0.04,
                    ease: QUESTION_EASE,
                  }}
                  className={`w-full min-h-[34px] lg:min-h-[40px] rounded-full border pl-1.5 pr-3 py-0.5 flex items-center gap-2.5 text-left transition-colors duration-200 ${pillClasses} ${
                    hasAnswered
                      ? "cursor-default"
                      : "cursor-pointer active:scale-[0.99]"
                  }`}
                >
                  <span
                    className={`w-[26px] h-[26px] lg:w-[29px] lg:h-[29px] rounded-full inline-flex items-center justify-center text-[11px] lg:text-[11.5px] font-extrabold shrink-0 transition-colors ${ballClasses}`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>

                  <div className="quiz-option-math flex-1 text-[13px] lg:text-[13.5px] font-bold">
                    <MathText>{optMarkdown}</MathText>
                  </div>

                  {variant === "correct" && (
                    <CheckCircle2
                      className="w-4 h-4 text-[#34D399] shrink-0"
                      strokeWidth={2.25}
                    />
                  )}
                  {variant === "wrong" && (
                    <XCircle
                      className="w-4 h-4 text-[#EF4444] shrink-0"
                      strokeWidth={2.25}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Simulated macOS Pointer Cursor during auto-play (vanishes instantly when user hovers) */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            opacity:
              !userHoveringStage && isSectionActive && targetCursorIdx !== null
                ? 1
                : 0,
            left: targetCursorIdx !== null ? "64%" : "82%",
            top:
              targetCursorIdx !== null
                ? `${OPTION_CURSOR_Y_PCT[targetCursorIdx]}%`
                : "86%",
            scale: cursorPressing ? 0.86 : 1,
          }}
          transition={{
            left: { type: "spring", stiffness: 200, damping: 26 },
            top: { type: "spring", stiffness: 200, damping: 26 },
            opacity: { duration: 0.22 },
            scale: { duration: 0.1 },
          }}
          className="hidden md:block pointer-events-none absolute z-30 -translate-x-1 -translate-y-1"
        >
          {/* Click ripple */}
          <AnimatePresence>
            {rippleKey > 0 && cursorPressing && (
              <motion.span
                key={rippleKey}
                initial={{ opacity: 0.7, scale: 0.3 }}
                animate={{ opacity: 0, scale: 2.1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: "easeOut" }}
                className="absolute -left-2 -top-2 w-5 h-5 rounded-full border border-white/75"
              />
            )}
          </AnimatePresence>

          {/* Crisp macOS pointer arrow SVG */}
          <svg
            width="18"
            height="22"
            viewBox="0 0 18 22"
            fill="none"
            className="text-[#0B0B0F] drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]"
          >
            <path
              d="M1.5 1.5L1.5 17.5L5.8 13.4L9.2 20.2L11.7 19L8.3 12.2L14.5 12.2L1.5 1.5Z"
              fill="currentColor"
              stroke="white"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      </div>
    </div>
  );

  return (
    <header
      ref={headerRef}
      id="top"
      className="mesh-bg pt-[82px] sm:pt-[90px] pb-0 px-4 sm:px-6 text-center"
    >
      <div className="relative z-10 max-w-[960px] mx-auto">
        <div className="font-hand text-[12.5px] tracking-[0.16em] uppercase text-[#0B0B0F] inline-flex items-center gap-2 mb-7">
          AI HOMEWORK TUTOR &amp; FAMILY QUIZ BATTLES
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded-[6px] bg-[#0D0B14] inline-flex items-center justify-center rotate-6 shadow-[0_4px_10px_rgba(13,11,20,0.2)]"
          >
            <OrbAvatar size={13} mood="neutral" />
          </span>
        </div>

        <h1 className="font-display font-bold tracking-[-0.035em] leading-[1.08] text-[#0B0B0F] text-[clamp(32px,4.8vw,50px)] max-w-[640px] mx-auto">
          Homework help kids
          <br />
          actually want to open.
        </h1>

        <div className="mt-7 sm:mt-8 flex flex-col items-center gap-3">
          <a
            id="hero-install-cta"
            href="#install"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#0B0B0F] font-semibold text-[14px] pl-[22px] pr-6 py-2.5 border border-transparent shadow-[0_0_0_1px_rgba(11,11,15,0.06),0_10px_28px_rgba(15,15,30,0.09)] hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(11,11,15,0.09),0_14px_34px_rgba(15,15,30,0.13)] transition-all"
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

        {/* Desktop / Tablet: Wide Upper-Only Metallic MacBook Screen Lid (no bottom frame) */}
        <div className="hidden md:block mt-8 mx-auto w-full max-w-[920px]">
          <div className="relative w-full aspect-[798/404] drop-shadow-[0_24px_54px_rgba(14,16,30,0.22)]">
            <img
              src="/macbook-top-lid.png"
              alt="QuizRope running inside a MacBook Pro display"
              width={798}
              height={404}
              className="w-full h-full object-contain select-none pointer-events-none block"
            />

            {/* Authentic Subtle macOS Menu Bar alongside the real camera notch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[3.4%] right-[3.4%] top-[4.4%] h-[4%] flex items-center justify-between text-[10.5px] font-medium text-white/55 select-none z-20"
            >
              <div className="flex items-center gap-3">
                <span className="font-semibold text-white/80">QuizRope</span>
                <span className="hidden lg:inline text-white/45">
                  Solo Arena
                </span>
                <span className="hidden lg:inline text-white/45">
                  {currentQuestion.topic}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-white/60">
                <Wifi className="w-3 h-3" strokeWidth={2} />
                <BatteryFull className="w-3.5 h-3.5" strokeWidth={2} />
                <span className="tabular-nums font-semibold text-white/75">
                  9:41
                </span>
              </div>
            </div>

            {/* Exact pixel-measured inner Retina viewport (below camera notch, open flush at bottom) */}
            <div className="absolute left-[2.4%] right-[2.4%] top-[8.6%] bottom-0 overflow-hidden flex items-center justify-center">
              {quizStageInner}
            </div>
          </div>
        </div>

        {/* Mobile: Upper-Only iPhone 16 Pro Titanium Frame (< md, open flush at bottom) */}
        <div className="md:hidden mt-7 mx-auto max-w-[366px] relative px-1.5">
          {/* Left titanium hardware buttons (Action + Volume Up/Down) */}
          <span
            aria-hidden="true"
            className="absolute left-[3px] top-[76px] w-[3px] h-[20px] rounded-l-[2px] bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B]"
          />
          <span
            aria-hidden="true"
            className="absolute left-[3px] top-[112px] w-[3px] h-[36px] rounded-l-[2px] bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B]"
          />
          <span
            aria-hidden="true"
            className="absolute left-[3px] top-[156px] w-[3px] h-[36px] rounded-l-[2px] bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B]"
          />
          {/* Right titanium power button */}
          <span
            aria-hidden="true"
            className="absolute right-[3px] top-[128px] w-[3px] h-[54px] rounded-r-[2px] bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B]"
          />

          {/* Outer brushed titanium rail (48px = 45px bezel + 3px rail) */}
          <div className="rounded-t-[48px] p-[3px] pb-0 bg-gradient-to-b from-[#E2E8F0] via-[#94A3B8] to-[#475569] shadow-[0_24px_54px_rgba(14,16,30,0.28)]">
            {/* Inner obsidian glass bezel (45px = 37px OLED + 8px bezel) */}
            <div className="rounded-t-[45px] p-[8px] pb-0 bg-[#050507] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)]">
              {/* iPhone OLED Display */}
              <div className="bg-[#0D0B14] rounded-t-[37px] overflow-hidden pb-3 relative">
                {/* Transparent iPhone Status Bar + Dynamic Island overlaid seamlessly on full-bleed screen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 pt-3 text-white/85 select-none bg-transparent"
                >
                  <span className="text-[11px] font-semibold tracking-tight tabular-nums w-12 text-left">
                    9:41
                  </span>

                  {/* Dynamic Island pill with subtle TrueDepth lens */}
                  <div className="w-[80px] h-[22px] rounded-full bg-black flex items-center justify-end pr-2 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#131829] shadow-[inset_0_0_2px_rgba(99,102,241,0.55)] flex items-center justify-center">
                      <span className="w-1 h-1 rounded-full bg-[#312E81]/90" />
                    </span>
                  </div>

                  {/* Cellular + Wi-Fi + Battery */}
                  <div className="flex items-center justify-end gap-1.5 w-12 text-white/80">
                    <span className="inline-flex items-end gap-[1.5px] h-[9px]">
                      <span className="w-[2px] h-[3.5px] rounded-[0.5px] bg-current" />
                      <span className="w-[2px] h-[5.5px] rounded-[0.5px] bg-current" />
                      <span className="w-[2px] h-[7.5px] rounded-[0.5px] bg-current" />
                      <span className="w-[2px] h-[9px] rounded-[0.5px] bg-current" />
                    </span>
                    <Wifi className="w-3 h-3" strokeWidth={2} />
                    <BatteryFull className="w-3.5 h-3.5" strokeWidth={2} />
                  </div>
                </div>

                {quizStageInner}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
});

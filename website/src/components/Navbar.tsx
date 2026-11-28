"use client";

import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useSpring,
} from "motion/react";
import type { OrbMood, SectionId } from "@/data/landing";
import { OrbAvatar } from "./OrbAvatar";
import { ChevronDown, Flame, Sparkles, X } from "lucide-react";

export interface LiveQuizBadge {
  score: number;
  streak: number;
  round: number;
  totalRounds: number;
  eventText: string | null;
  eventTick: number;
  mood: OrbMood;
}

interface NavbarProps {
  liveQuiz: LiveQuizBadge;
}

interface SectionMeta {
  id: SectionId;
  label: string;
  tileSub: string;
  pillTitle: string;
  pillSub: string;
  accent: string;
  ctaLabel: string;
  ctaHref: string;
}

const SECTIONS: SectionMeta[] = [
  {
    id: "top",
    label: "Demo",
    tileSub: "Live quiz",
    pillTitle: "QuizRope",
    pillSub: "Live Math Demo",
    accent: "#6C5CE7",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "features",
    label: "Features",
    tileSub: "5 highlights",
    pillTitle: "What it does",
    pillSub: "AI Tutor · Battles",
    accent: "#A78BFA",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "tour",
    label: "App Tour",
    tileSub: "11 tools",
    pillTitle: "App Tour",
    pillSub: "11 study tools",
    accent: "#42FAFE",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "under-the-hood",
    label: "Tech",
    tileSub: "Parent-safe",
    pillTitle: "Under the hood",
    pillSub: "Parent-safe tech",
    accent: "#34D399",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "steps",
    label: "3 Steps",
    tileSub: "30s setup",
    pillTitle: "Three steps",
    pillSub: "Ready in 30s",
    accent: "#FBBF24",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "what-it-is",
    label: "Compare",
    tileSub: "Overview",
    pillTitle: "Why QuizRope",
    pillSub: "How it compares",
    accent: "#E85D75",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "free",
    label: "Free",
    tileSub: "$0 access",
    pillTitle: "Currently Free",
    pillSub: "No ads · $0",
    accent: "#34D399",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "faq",
    label: "FAQ",
    tileSub: "6 answers",
    pillTitle: "Quick answers",
    pillSub: "6 questions",
    accent: "#C4B5FD",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
  {
    id: "install",
    label: "Install",
    tileSub: "iOS",
    pillTitle: "Ready to play?",
    pillSub: "iOS",
    accent: "#42FAFE",
    ctaLabel: "Install now",
    ctaHref: "#install",
  },
];

const NAV_LINKS: Array<{ id: SectionId; label: string }> = [
  { id: "what-it-is", label: "What it is" },
  { id: "features", label: "Features" },
  { id: "free", label: "Free" },
  { id: "faq", label: "FAQ" },
];

// Smooth interruptible spring physics for capsule dimensions
const SIZE_SPRING = {
  stiffness: 320,
  damping: 32,
  mass: 0.85,
};

const BLUR_EASE = [0.25, 1, 0.5, 1] as const;

const RING_RADIUS = 11.5;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

export const Navbar = memo(function Navbar({ liveQuiz }: NavbarProps) {
  const [activeSection, setActiveSection] = useState<SectionId>("top");
  const [scrolled, setScrolled] = useState(false);
  const [pastHeroCta, setPastHeroCta] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showLiveActivity, setShowLiveActivity] = useState(false);
  const [isMeasured, setIsMeasured] = useState(false);

  const islandRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const ringCircleRef = useRef<SVGCircleElement>(null);
  const scrolledRef = useRef(false);
  const pastHeroCtaRef = useRef(false);
  const activeSectionRef = useRef<SectionId>("top");
  const hasJumpedRef = useRef(false);

  // Interruptible spring MotionValues (update DOM directly outside React render cycle)
  const springWidth = useSpring(0, SIZE_SPRING);
  const springHeight = useSpring(0, SIZE_SPRING);

  // Instant rAF scroll tracking (zero debounce lag; hysteresis prevents edge flicker)
  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      const docEl = document.documentElement;
      const maxScroll = docEl.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;

      if (ringCircleRef.current) {
        ringCircleRef.current.style.strokeDashoffset = `${RING_CIRC * (1 - progress)
          }`;
      }

      const nextScrolled = scrolledRef.current ? y > 54 : y > 88;
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled;
        setScrolled(nextScrolled);
      }

      const heroCtaEl = document.getElementById("hero-install-cta");
      const nextPastHeroCta = heroCtaEl
        ? pastHeroCtaRef.current
          ? heroCtaEl.getBoundingClientRect().bottom <= 78
          : heroCtaEl.getBoundingClientRect().bottom <= 62
        : y > 260;
      if (nextPastHeroCta !== pastHeroCtaRef.current) {
        pastHeroCtaRef.current = nextPastHeroCta;
        setPastHeroCta(nextPastHeroCta);
      }

      let nextSection: SectionId = "top";
      const atBottom =
        window.innerHeight + y >= docEl.scrollHeight - 40 && maxScroll > 0;
      if (atBottom) {
        nextSection = "install";
      } else {
        for (const sec of SECTIONS) {
          const el = document.getElementById(sec.id);
          if (el && el.getBoundingClientRect().top <= 210) {
            nextSection = sec.id;
          }
        }
      }

      if (nextSection !== activeSectionRef.current) {
        activeSectionRef.current = nextSection;
        setActiveSection(nextSection);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Flash Live Activity inside the top Island only on manual user clicks in the Hero quiz
  useEffect(() => {
    if (liveQuiz.eventTick === 0 || !liveQuiz.eventText) return;
    setShowLiveActivity(true);
    const id = setTimeout(() => setShowLiveActivity(false), 2200);
    return () => clearTimeout(id);
  }, [liveQuiz.eventTick, liveQuiz.eventText]);

  // Close expanded drawer on outside click or Escape
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (islandRef.current && !islandRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, [expanded]);

  const currentMeta =
    SECTIONS.find((s) => s.id === activeSection) ?? SECTIONS[0];
  const isCompactMode = scrolled && !expanded;
  const showBrand = !isCompactMode || expanded;
  const showIslandCta = pastHeroCta;
  const showMobileMenuBtn = !isCompactMode && !expanded;
  const hasRightContent = showIslandCta || expanded;

  // Mode key changes ONLY on macro state transitions (not between compact sections — persistent pill handles those smoothly)
  const centerModeKey = expanded
    ? "expanded-bar"
    : showLiveActivity
      ? "live-activity"
      : isCompactMode
        ? "compact-pill"
        : "top-nav";

  // Measure off-screen intrinsic mirror -> feed target directly into interruptible springs
  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const syncTarget = () => {
      const rect = el.getBoundingClientRect();
      const targetW = Math.ceil(rect.width);
      const targetH = Math.ceil(rect.height);
      if (targetW <= 0 || targetH <= 0) return;

      if (!hasJumpedRef.current) {
        hasJumpedRef.current = true;
        springWidth.jump(targetW);
        springHeight.jump(targetH);
        setIsMeasured(true);
      } else {
        springWidth.set(targetW);
        springHeight.set(targetH);
      }
    };

    syncTarget();
    const ro = new ResizeObserver(syncTarget);
    ro.observe(el);
    return () => ro.disconnect();
  }, [
    activeSection,
    scrolled,
    pastHeroCta,
    expanded,
    showLiveActivity,
    liveQuiz.eventText,
    springWidth,
    springHeight,
  ]);

  const renderCenterMeasure = () => {
    if (showLiveActivity && !expanded) {
      return (
        <div className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-full border border-transparent text-[12.5px] font-semibold whitespace-nowrap">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
            {liveQuiz.eventText}
          </span>
          <span>·</span>
          <span>Score {liveQuiz.score}</span>
        </div>
      );
    }

    if (isCompactMode) {
      return (
        <div className="inline-flex items-center gap-2 pl-3.5 pr-2.5 py-1 rounded-full border border-transparent whitespace-nowrap">
          <span className="text-[12.5px] font-semibold">
            {currentMeta.pillTitle}
          </span>
          <span className="hidden sm:inline text-[11.5px]">
            {currentMeta.pillSub}
          </span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
        </div>
      );
    }

    if (expanded) {
      return null;
    }

    return (
      <div className="hidden md:flex items-center gap-[18px] text-[13px] font-medium whitespace-nowrap">
        {NAV_LINKS.map((link) => (
          <span key={link.id}>{link.label}</span>
        ))}
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Off-screen intrinsic target measurement mirror */}
      <div
        aria-hidden="true"
        className="fixed -top-[9999px] left-0 opacity-0 pointer-events-none select-none"
      >
        <div
          ref={measureRef}
          className={
            expanded
              ? "w-[min(510px,calc(100vw-20px))] px-3.5 pt-3 pb-3"
              : `w-max max-w-[calc(100vw-20px)] pl-3 sm:pl-[15px] pt-2 pb-2.5 ${hasRightContent
                ? "pr-2 sm:pr-2.5"
                : "pr-2.5 md:pr-[18px]"
              }`
          }
        >
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="inline-flex items-center shrink-0">
              <span className="w-[26px] h-[26px] shrink-0" />
              {showBrand && (
                <span className="ml-2 font-brand text-[15px] tracking-[0.06em] whitespace-nowrap">
                  QUIZROPE
                </span>
              )}
            </div>
            <div className="flex items-center justify-center min-h-[30px]">
              {renderCenterMeasure()}
            </div>
            {(hasRightContent || showMobileMenuBtn) && (
              <div
                className={`items-center gap-1.5 shrink-0 ${hasRightContent ? "flex" : "flex md:hidden"
                  }`}
              >
                {showMobileMenuBtn && (
                  <span className="md:hidden w-7 h-7 shrink-0" />
                )}
                {showIslandCta && (
                  <span className="text-[12.5px] font-semibold px-3.5 py-[6px] border border-transparent inline-flex items-center whitespace-nowrap">
                    {isCompactMode ? currentMeta.ctaLabel : "Install now"}
                  </span>
                )}
                {expanded && <span className="w-7 h-7 shrink-0" />}
              </div>
            )}
          </div>

          {expanded && (
            <div className="mt-3 pt-3 border-t border-white/[0.08]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SECTIONS.filter((s) => s.id !== "install").map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-[15px] border border-transparent px-3 py-2.5 text-left"
                  >
                    <div className="text-[12.5px] font-semibold leading-tight">
                      {sec.label}
                    </div>
                    <div className="text-[10.5px] mt-0.5 leading-tight">
                      {sec.tileSub}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 h-[3.5px]" />
            </div>
          )}
        </div>
      </div>

      {/* Top-stuck MacBook-style Dynamic Notch + continuous top bezel rail */}
      <div
        className="fixed top-0 left-0 right-0 z-50 flex flex-col items-center pointer-events-none"
        style={{ contain: "layout style" }}
      >
        <div
          aria-hidden="true"
          className="w-full h-[5px] sm:h-[6px] bg-[#0A0A0D] shrink-0"
        />
        <div className="inline-flex items-start max-w-full px-0 sm:px-2.5 drop-shadow-[0_14px_34px_rgba(6,6,14,0.28)]">
          {/* Left outward concave Mac notch ear (12px true quarter-circle + 1px top/right bleed for zero kink) */}
          <svg
            aria-hidden="true"
            width="13"
            height="13"
            viewBox="0 0 13 13"
            fill="none"
            className="w-[11px] h-[11px] sm:w-[13px] sm:h-[13px] shrink-0 -mr-px -mt-px text-[#0A0A0D]"
          >
            <path
              d="M0 0 H13 V13 H12 C12 6.373 6.627 1 0 1 Z"
              fill="currentColor"
            />
          </svg>

          <motion.nav
            ref={islandRef}
            aria-label="Primary"
            style={{
              width: isMeasured ? springWidth : undefined,
              height: isMeasured ? springHeight : undefined,
              borderBottomLeftRadius: expanded ? 29 : 18,
              borderBottomRightRadius: expanded ? 29 : 18,
            }}
            className={`pointer-events-auto bg-[#0A0A0D] text-white transition-[border-radius] duration-300 ${expanded
              ? "max-h-[calc(100dvh-16px)] overflow-y-auto overscroll-contain"
              : "overflow-hidden"
              }`}
          >
          <div
            className={`w-full ${expanded
              ? "px-3.5 pt-3 pb-3"
              : `pl-3 sm:pl-[15px] pt-2 pb-2.5 ${hasRightContent
                ? "pr-2 sm:pr-2.5"
                : "pr-2.5 md:pr-[18px]"
              }`
              }`}
          >
            {/* Top Row — rides the parent's spring width smoothly */}
            <div className="flex items-center justify-between gap-2 sm:gap-4 w-full">
              {/* Left: Orb + smoothly tucking Brand */}
              <a
                href="#top"
                onClick={() => setExpanded(false)}
                className="inline-flex items-center shrink-0"
              >
                <span className="relative w-[26px] h-[26px] inline-flex items-center justify-center shrink-0">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    className="absolute inset-0 -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="13"
                      cy="13"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="1.5"
                    />
                    <circle
                      ref={ringCircleRef}
                      cx="13"
                      cy="13"
                      r={RING_RADIUS}
                      fill="none"
                      stroke={currentMeta.accent}
                      strokeWidth="1.5"
                      strokeDasharray={RING_CIRC}
                      strokeDashoffset={RING_CIRC}
                      strokeLinecap="round"
                      className="transition-[stroke] duration-300"
                    />
                  </svg>
                  <OrbAvatar
                    size={19}
                    mood={showLiveActivity ? liveQuiz.mood : "neutral"}
                  />
                </span>

                <motion.span
                  initial={false}
                  animate={{
                    maxWidth: showBrand ? 96 : 0,
                    marginLeft: showBrand ? 8 : 0,
                    opacity: showBrand ? 1 : 0,
                    filter: showBrand ? "blur(0px)" : "blur(4px)",
                  }}
                  transition={{ duration: 0.22, ease: BLUR_EASE }}
                  className="overflow-hidden font-brand text-[15px] tracking-[0.06em] text-white whitespace-nowrap inline-block"
                >
                  QUIZ<span className="text-[#42FAFE]">ROPE</span>
                </motion.span>
              </a>

              {/* Center Slot — NO tight overflow-hidden so blur halos never get vertically sliced */}
              <div className="relative flex-1 min-w-0 h-[30px] flex items-center justify-center">
                <AnimatePresence mode="wait" initial={false}>
                  {centerModeKey === "live-activity" ? (
                    <motion.div
                      key={`live-${liveQuiz.eventTick}`}
                      initial={{ opacity: 0, filter: "blur(5px)", y: 3 }}
                      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                      exit={{ opacity: 0, filter: "blur(5px)", y: -3 }}
                      transition={{ duration: 0.16, ease: BLUR_EASE }}
                      className="flex items-center gap-2 pl-2 pr-2.5 py-0.5 rounded-full bg-white/[0.06] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.1)] text-[12.5px] font-semibold whitespace-nowrap"
                    >
                      <span className="inline-flex items-center gap-1 text-[#34D399]">
                        {liveQuiz.streak >= 2 ? (
                          <Flame
                            className="w-3.5 h-3.5 text-[#FBBF24] fill-current"
                            strokeWidth={2}
                          />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
                        )}
                        {liveQuiz.eventText}
                      </span>
                      <span className="text-white/25">·</span>
                      <span className="text-white/75 tabular-nums">
                        Score {liveQuiz.score}
                      </span>
                    </motion.div>
                  ) : centerModeKey === "compact-pill" ? (
                    /* ONE persistent pill shell — only the inner text crossfades cleanly (zero double-border overlap or edge clipping!) */
                    <motion.button
                      key="compact-pill"
                      type="button"
                      onClick={() => setExpanded(true)}
                      aria-expanded={expanded}
                      aria-label="Open section menu"
                      initial={{ opacity: 0, filter: "blur(4px)", scale: 0.96 }}
                      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                      exit={{ opacity: 0, filter: "blur(4px)", scale: 0.96 }}
                      transition={{ duration: 0.16, ease: BLUR_EASE }}
                      className="inline-flex items-center justify-center gap-2 pl-3.5 pr-2.5 py-1 rounded-full bg-white/[0.06] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.12)] hover:bg-white/[0.11] transition-colors cursor-pointer whitespace-nowrap max-w-full"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={activeSection}
                          initial={{ opacity: 0, y: 4, filter: "blur(5px)" }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                            transition: {
                              duration: 0.2,
                              delay: 0.04,
                              ease: BLUR_EASE,
                            },
                          }}
                          exit={{
                            opacity: 0,
                            y: -4,
                            filter: "blur(5px)",
                            transition: { duration: 0.1, ease: BLUR_EASE },
                          }}
                          className="inline-flex items-center gap-2 whitespace-nowrap"
                        >
                          <span className="text-[12.5px] font-semibold text-white">
                            {currentMeta.pillTitle}
                          </span>
                          <span className="hidden sm:inline text-[11.5px] text-white/50">
                            {currentMeta.pillSub}
                          </span>
                        </motion.span>
                      </AnimatePresence>
                      <ChevronDown
                        className="w-3.5 h-3.5 text-white/50 shrink-0"
                        strokeWidth={2}
                      />
                    </motion.button>
                  ) : centerModeKey === "expanded-bar" ? null : (
                    <motion.div
                      key="top-nav"
                      initial={{ opacity: 0, filter: "blur(4px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, filter: "blur(4px)" }}
                      transition={{ duration: 0.15, ease: BLUR_EASE }}
                      className="hidden md:flex items-center gap-[18px] text-[13px] font-medium text-white/70 whitespace-nowrap"
                    >
                      {NAV_LINKS.map((link) => (
                        <a
                          key={link.id}
                          href={`#${link.id}`}
                          onClick={() => setExpanded(false)}
                          className={`transition-colors ${activeSection === link.id
                            ? "text-white font-semibold"
                            : "hover:text-white"
                            }`}
                        >
                          {link.label}
                        </a>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right: Mobile toggle + Install CTA (appears after scrolling past hero button) + iOS circular close */}
              {(hasRightContent || showMobileMenuBtn) && (
                <div
                  className={`items-center gap-1.5 shrink-0 ${hasRightContent ? "flex" : "flex md:hidden"
                    }`}
                >
                  {showMobileMenuBtn && (
                    <button
                      type="button"
                      onClick={() => setExpanded(true)}
                      aria-label="Open section menu"
                      className="md:hidden w-7 h-7 rounded-full bg-white/[0.08] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.1)] hover:bg-white/[0.14] inline-flex items-center justify-center text-white/80 cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  )}

                  <AnimatePresence initial={false}>
                    {showIslandCta && (
                      <motion.a
                        key="island-install-cta"
                        href={isCompactMode ? currentMeta.ctaHref : "#install"}
                        onClick={() => setExpanded(false)}
                        initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
                        transition={{ duration: 0.2, ease: BLUR_EASE }}
                        className="bg-white text-[#0B0B0F] text-[12.5px] font-semibold px-3.5 py-[6px] rounded-full border border-transparent inline-flex items-center hover:bg-[#F2F2F7] transition-colors whitespace-nowrap"
                      >
                        {isCompactMode ? currentMeta.ctaLabel : "Install now"}
                      </motion.a>
                    )}
                  </AnimatePresence>

                  {expanded && (
                    <button
                      type="button"
                      onClick={() => setExpanded(false)}
                      aria-label="Close navigation menu"
                      className="w-7 h-7 rounded-full bg-white/[0.11] border border-transparent hover:bg-white/[0.18] inline-flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer shrink-0 shadow-[0_0_0_1px_rgba(255,255,255,0.1),inset_0_1px_0_rgba(255,255,255,0.14)]"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Expanded iOS Control Center Squircle Grid — fast 100ms blur-exit prevents bottom-edge slicing during collapse */}
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  key="drawer"
                  initial={{ opacity: 0, scale: 0.96, filter: "blur(6px)" }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                    transition: { duration: 0.22, delay: 0.04, ease: BLUR_EASE },
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.96,
                    filter: "blur(6px)",
                    transition: { duration: 0.1, ease: BLUR_EASE },
                  }}
                  style={{ transformOrigin: "top center" }}
                  className="mt-3 pt-3 border-t border-white/[0.08]"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SECTIONS.filter((s) => s.id !== "install").map((sec) => {
                      const isActive = activeSection === sec.id;
                      return (
                        <a
                          key={sec.id}
                          href={`#${sec.id}`}
                          onClick={() => setExpanded(false)}
                          className={`group relative rounded-[15px] px-3 py-2.5 text-left transition-all duration-200 active:scale-[0.97] ${isActive
                            ? "bg-white text-[#0B0B0F] border border-transparent shadow-[0_6px_18px_rgba(255,255,255,0.16)]"
                            : "surface-dark-tile bg-gradient-to-b from-white/[0.09] to-white/[0.04] text-white hover:from-white/[0.14] hover:to-white/[0.07]"
                            }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[12.5px] font-semibold leading-tight truncate">
                              {sec.label}
                            </span>
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#0B0B0F] shrink-0"
                              />
                            )}
                          </div>
                          <div
                            className={`text-[10.5px] mt-0.5 leading-tight truncate ${isActive
                              ? "text-[#0B0B0F]/60 font-medium"
                              : "text-white/45 group-hover:text-white/60"
                              }`}
                          >
                            {sec.tileSub}
                          </div>
                        </a>
                      );
                    })}
                  </div>

                  {/* Signature iOS sheet grabber pill */}
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    aria-label="Collapse menu"
                    className="mx-auto mt-2.5 block w-9 h-[3.5px] rounded-full bg-white/22 hover:bg-white/40 transition-colors cursor-pointer"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.nav>

          {/* Right outward concave Mac notch ear (12px true quarter-circle + 1px top/left bleed for zero kink) */}
          <svg
            aria-hidden="true"
            width="13"
            height="13"
            viewBox="0 0 13 13"
            fill="none"
            className="w-[11px] h-[11px] sm:w-[13px] sm:h-[13px] shrink-0 -ml-px -mt-px text-[#0A0A0D]"
          >
            <path
              d="M13 0 H0 V13 H1 C1 6.373 6.373 1 13 1 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </MotionConfig>
  );
});

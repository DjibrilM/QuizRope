"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  RefreshCw,
} from "lucide-react";
import { FEATURE_TABS, type FeatureKey } from "@/data/landing";
import { useSectionActive } from "@/hooks/useSectionActive";
import { MathText } from "./MathText";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generatePairCode(): string {
  let raw = "";
  for (let i = 0; i < 6; i++) {
    raw += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `${raw.slice(0, 3)}-${raw.slice(3)}`;
}

const INITIAL_DEMO_TTL = 12;
const FULL_TTL = 60;

const LOCALE_SAMPLES = [
  {
    flag: "🇺🇸",
    name: "English",
    tag: "LTR",
    sample: "Let's solve 3x + 5 = 20 together!",
  },
  {
    flag: "🇸🇦",
    name: "العربية",
    tag: "RTL",
    sample: "لنحل المعادلة 3x + 5 = 20 خطوة بخطوة!",
    rtl: true,
  },
  {
    flag: "🇪🇸",
    name: "Español",
    tag: "LTR",
    sample: "¡Resolvamos 3x + 5 = 20 paso a paso!",
  },
  {
    flag: "🇫🇷",
    name: "Français",
    tag: "LTR",
    sample: "Résolvons 3x + 5 = 20 ensemble !",
  },
  {
    flag: "🇮🇳",
    name: "हिन्दी",
    tag: "Devanagari",
    sample: "आइए 3x + 5 = 20 को एक साथ हल करें!",
  },
  {
    flag: "🇯🇵",
    name: "日本語",
    tag: "CJK",
    sample: "一緒に 3x + 5 = 20 を解こう！",
  },
];

const IOS_TILE =
  "surface-dark-tile bg-gradient-to-b from-white/[0.09] to-white/[0.04]";

function FeatureVisual({
  active,
  isSectionActive,
}: {
  active: FeatureKey;
  isSectionActive: boolean;
}) {
  const [redScore, setRedScore] = useState(40);
  const [blueScore, setBlueScore] = useState(30);
  const [linkCode, setLinkCode] = useState("Q7R-4M9");
  const [linkSeconds, setLinkSeconds] = useState(INITIAL_DEMO_TTL);
  const [linkMaxSeconds, setLinkMaxSeconds] = useState(FULL_TTL);
  const [copied, setCopied] = useState(false);
  const [refreshSpin, setRefreshSpin] = useState(false);
  const [localeIdx, setLocaleIdx] = useState(0);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Live 1-second expiration countdown only while Device Linking tab AND section are visible
  useEffect(() => {
    if (!isSectionActive || active !== "linking" || linkSeconds <= 0) return;
    const id = setTimeout(() => setLinkSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [isSectionActive, active, linkSeconds]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleRefreshCode = useCallback(() => {
    setLinkCode(generatePairCode());
    setLinkSeconds(FULL_TTL);
    setLinkMaxSeconds(FULL_TTL);
    setCopied(false);
    setRefreshSpin(true);
    setTimeout(() => setRefreshSpin(false), 380);
  }, []);

  const handleCopyCode = useCallback(() => {
    if (linkSeconds <= 0) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(linkCode).catch(() => { });
    }
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
  }, [linkCode, linkSeconds]);

  if (active === "homework") {
    return (
      <div className="rounded-[18px] p-[3.5px] bg-gradient-to-b from-[#CBD5E1] via-[#94A3B8] to-[#64748B] shadow-[0_18px_40px_rgba(15,23,42,0.18)]">
        <div className="whiteboard-surface rounded-[14.5px] px-4 sm:px-5 pt-4 pb-3 text-[#0F172A] min-h-[240px] sm:min-h-[250px] flex flex-col justify-between overflow-hidden">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-hand text-[11px] font-bold tracking-[0.12em] uppercase text-[#4F46E5]">
                STEP-BY-STEP SOLUTION
              </span>
              <span className="text-[11px] font-semibold text-[#64748B]">
                Algebra
              </span>
            </div>
            <div className="whiteboard-math text-[14.5px] sm:text-[15.5px] font-bold text-[#0F172A] pb-2.5 mb-3 border-b border-dashed border-[#CBD5E1] overflow-x-auto no-scrollbar">
              <MathText>{"Solve $x^{2} - 4x + 1 = 0$"}</MathText>
            </div>
            <div className="whiteboard-math text-[12.5px] sm:text-[13.5px] text-[#1E293B] leading-[1.75] overflow-x-auto no-scrollbar">
              <MathText>
                {"1. Apply $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} = \\frac{4 \\pm \\sqrt{12}}{2}$\n\n2. Simplify $\\sqrt{12} = 2\\sqrt{3} \\Rightarrow$ **$\\color{#059669}{x = 2 \\pm \\sqrt{3}}$**"}
              </MathText>
            </div>
          </div>

          {/* Whiteboard marker tray */}
          <div
            aria-hidden="true"
            className="mt-4 pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-1.5"
          >
            <span className="w-7 h-[4px] rounded-full bg-[#1E293B]" />
            <span className="w-7 h-[4px] rounded-full bg-[#4F46E5]" />
            <span className="w-7 h-[4px] rounded-full bg-[#059669]" />
            <span className="w-6 h-[6px] rounded-[2px] bg-[#94A3B8] ml-1.5" />
          </div>
        </div>
      </div>
    );
  }

  if (active === "battles") {
    const total = redScore + blueScore;
    const redPct = Math.max(
      15,
      Math.min(85, Math.round((redScore / total) * 100)),
    );

    return (
      <>
        <div className="flex items-center justify-between text-[11px] text-white/50 uppercase tracking-[0.1em] font-semibold">
          <span>Split-Screen · Science</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setRedScore((s) => s + 10)}
            className={`${IOS_TILE} hover:from-white/[0.13] hover:to-white/[0.06] active:scale-[0.97] rounded-[16px] px-3 sm:px-4 py-3 text-left transition-all cursor-pointer`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-white/55">
                Red · Maya
              </span>
              <span className="w-2 h-2 rounded-full bg-[#FF6B6B]" />
            </div>
            <div className="text-[26px] sm:text-[28px] font-extrabold text-white leading-tight mt-1 tabular-nums">
              {redScore}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setBlueScore((s) => s + 10)}
            className={`${IOS_TILE} hover:from-white/[0.13] hover:to-white/[0.06] active:scale-[0.97] rounded-[16px] px-3 sm:px-4 py-3 text-left transition-all cursor-pointer`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-white/55">
                Blue · Leo
              </span>
              <span className="w-2 h-2 rounded-full bg-[#4ECDC4]" />
            </div>
            <div className="text-[26px] sm:text-[28px] font-extrabold text-white leading-tight mt-1 tabular-nums">
              {blueScore}
            </div>
          </button>
        </div>

        {/* iOS-style live rope momentum bar */}
        <div className="relative h-3 rounded-full bg-white/[0.08] p-[2px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
          <div className="w-full h-full rounded-full overflow-hidden flex">
            <div
              className="bg-[#FF6B6B]/85 transition-all duration-300"
              style={{ width: `${redPct}%` }}
            />
            <div className="flex-1 bg-[#4ECDC4]/85" />
          </div>
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.45)] transition-all duration-300"
            style={{ left: `calc(${redPct}% - 7px)` }}
          />
        </div>

        <div className="text-[11.5px] text-white/50 flex flex-wrap justify-between items-center gap-1">
          <span>First correct answer pulls the rope</span>
          <span className="text-white/85 font-semibold tabular-nums">
            {redPct}% / {100 - redPct}%
          </span>
        </div>
      </>
    );
  }

  if (active === "insights") {
    return (
      <>
        <div className="flex items-center justify-between text-[11px] text-white/50 uppercase tracking-[0.1em] font-semibold">
          <span>Parent Hub · Maya</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <div className={`${IOS_TILE} rounded-[15px] py-3 px-1.5 sm:px-2 text-center`}>
            <strong className="block text-[16px] sm:text-[19px] font-bold text-white leading-tight tabular-nums">
              18/22
            </strong>
            <span className="text-[10px] text-white/45 font-medium mt-0.5 block">
              Correct
            </span>
          </div>
          <div className={`${IOS_TILE} rounded-[15px] py-3 px-1.5 sm:px-2 text-center`}>
            <strong className="block text-[16px] sm:text-[19px] font-bold text-[#34D399] leading-tight tabular-nums">
              82%
            </strong>
            <span className="text-[10px] text-white/45 font-medium mt-0.5 block">
              Accuracy
            </span>
          </div>
          <div className={`${IOS_TILE} rounded-[15px] py-3 px-1.5 sm:px-2 text-center`}>
            <strong className="block text-[16px] sm:text-[19px] font-bold text-white leading-tight tabular-nums">
              4.1s
            </strong>
            <span className="text-[10px] text-white/45 font-medium mt-0.5 block">
              Avg Pace
            </span>
          </div>
        </div>

        <div
          className={`${IOS_TILE} rounded-[16px] px-4 py-3 flex justify-between items-center`}
        >
          <div>
            <div className="text-[13px] font-semibold text-white">
              Math · Fractions
            </div>
            <div className="text-[11.5px] text-white/50">
              Steady pace · 12/14 correct
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white text-[#0B0B0F] tabular-nums">
            86%
          </span>
        </div>
      </>
    );
  }

  if (active === "linking") {
    const isExpired = linkSeconds === 0;
    const isUrgent = !isExpired && linkSeconds <= 5;
    const isWarning = !isExpired && linkSeconds > 5 && linkSeconds <= 10;
    const progressPct = Math.max(
      0,
      Math.min(100, (linkSeconds / linkMaxSeconds) * 100),
    );

    const badgeClasses = isExpired
      ? "bg-[#EF4444]/15 text-[#FCA5A5]"
      : isUrgent
        ? "bg-[#EF4444]/15 text-[#F87171]"
        : isWarning
          ? "bg-[#FBBF24]/15 text-[#FBBF24]"
          : "bg-white/[0.08] text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]";

    const barColor = isExpired
      ? "#EF4444"
      : isUrgent
        ? "#EF4444"
        : isWarning
          ? "#FBBF24"
          : "#FFFFFF";

    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-white/50 uppercase tracking-[0.1em] font-semibold">
          <span>Family Hub · Device Link</span>
          <span
            className={`pl-2 pr-2.5 py-0.5 rounded-full border border-transparent text-[10.5px] font-semibold normal-case tracking-normal inline-flex items-center gap-1 tabular-nums transition-colors ${badgeClasses}`}
          >
            <Clock className="w-3 h-3" strokeWidth={2} />
            {isExpired ? "Expired" : `Expires in ${linkSeconds}s`}
          </span>
        </div>

        <div
          className={`relative ${IOS_TILE} rounded-[18px] px-4 pt-3.5 pb-3.5 text-center overflow-hidden transition-colors ${
            isExpired
              ? "border-[#EF4444]/35"
              : isUrgent
                ? "border-[#EF4444]/25"
                : ""
          }`}
        >
          <div className="text-[10.5px] text-white/45 tracking-[0.12em] uppercase mb-1 font-semibold">
            {isExpired ? "Session Code Expired" : "Session Code for Leo"}
          </div>

          <button
            type="button"
            disabled={isExpired}
            onClick={handleCopyCode}
            title={isExpired ? "Code expired" : "Click to copy code"}
            className={`font-display text-[24px] sm:text-[28px] font-extrabold tracking-[0.16em] sm:tracking-[0.22em] tabular-nums transition-all ${isExpired
              ? "text-white/25 line-through blur-[1.5px] cursor-default select-none"
              : "text-white hover:text-white/80 cursor-pointer"
              }`}
          >
            {linkCode}
          </button>

          {isExpired ? (
            <div className="mt-2.5 flex flex-col items-center gap-1.5">
              <span className="text-[11px] text-[#FCA5A5]/90">
                Codes expire automatically for safety
              </span>
              <button
                type="button"
                onClick={handleRefreshCode}
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0B0B0F] hover:bg-[#F2F2F7] active:scale-[0.97] text-[11.5px] font-semibold pl-3.5 pr-4 py-1.5 border border-transparent transition-all cursor-pointer shadow-[0_4px_14px_rgba(255,255,255,0.18)]"
              >
                <RefreshCw className="w-3 h-3" strokeWidth={2} />
                Generate new code
              </button>
            </div>
          ) : (
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className={`inline-flex items-center gap-1.5 rounded-full pl-3 pr-3.5 py-1 border border-transparent text-[11.5px] font-semibold transition-all active:scale-[0.97] cursor-pointer ${copied
                  ? "bg-white text-[#0B0B0F] shadow-[0_4px_12px_rgba(255,255,255,0.16)]"
                  : "bg-white/[0.1] hover:bg-white/[0.16] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.14)]"
                  }`}
              >
                {copied ? (
                  <Check className="w-3 h-3" strokeWidth={2} />
                ) : (
                  <Copy className="w-3 h-3" strokeWidth={2} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                onClick={handleRefreshCode}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] pl-3 pr-3.5 py-1 border border-transparent text-[11.5px] font-semibold text-white/80 hover:text-white transition-all active:scale-[0.97] cursor-pointer shadow-[0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.12)]"
              >
                <RefreshCw
                  className={`w-3 h-3 transition-transform duration-300 ${refreshSpin ? "rotate-180" : ""
                    }`}
                  strokeWidth={2}
                />
                Refresh
              </button>
            </div>
          )}

          <div className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-white/[0.06]">
            <div
              className="h-full transition-[width,background-color] duration-700 ease-linear"
              style={{ width: `${progressPct}%`, backgroundColor: barColor }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-[11.5px] text-white/50">
          <span>Leo’s iPad</span>
          {isExpired && (
            <span className="text-[#F87171] font-semibold">
              ● Code expired — refresh to pair
            </span>
          )}
        </div>
      </>
    );
  }

  const activeLocale = LOCALE_SAMPLES[localeIdx];

  return (
    <>
      <div className="flex items-center justify-between text-[11px] text-white/50 uppercase tracking-[0.1em] font-semibold">
        <span>Languages · 10 Locales</span>
      </div>

      {/* iOS Control Center Squircle Language Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {LOCALE_SAMPLES.map((loc, idx) => {
          const isActive = localeIdx === idx;
          return (
            <button
              key={loc.name}
              type="button"
              onClick={() => setLocaleIdx(idx)}
              className={`rounded-[14px] px-3 py-2 text-left transition-all duration-200 active:scale-[0.97] cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${isActive
                ? "bg-white text-[#0B0B0F] border border-transparent shadow-[0_6px_18px_rgba(255,255,255,0.16)]"
                : `${IOS_TILE} text-white hover:from-white/[0.14] hover:to-white/[0.07]`
                }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[12px] font-semibold truncate">
                  {loc.flag} {loc.name}
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#0B0B0F] shrink-0"
                  />
                )}
              </div>
              <div
                className={`text-[10px] mt-0.5 ${isActive ? "text-[#0B0B0F]/55 font-medium" : "text-white/40"
                  }`}
              >
                {loc.tag}
              </div>
            </button>
          );
        })}
      </div>

      {/* iOS Glass Preview Pill with Bottom-Up Blur Roll */}
      <div
        className={`${IOS_TILE} rounded-[14px] px-3.5 py-2.5 text-[12.5px] font-medium text-white overflow-hidden min-h-[42px] flex items-center`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={activeLocale.name}
            dir={activeLocale.rtl ? "rtl" : "ltr"}
            initial={{ opacity: 0, y: 12, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(5px)" }}
            transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
            className="block w-full"
          >
            {activeLocale.sample}
          </motion.span>
        </AnimatePresence>
      </div>
    </>
  );
}

export const FeaturesSpotlight = memo(function FeaturesSpotlight() {
  const sectionRef = useRef<HTMLElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const isSectionActive = useSectionActive(sectionRef);
  const [activeKey, setActiveKey] = useState<FeatureKey>("homework");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const current =
    FEATURE_TABS.find((t) => t.key === activeKey) ?? FEATURE_TABS[0];

  const updateTabScrollState = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    updateTabScrollState();
    const ro = new ResizeObserver(updateTabScrollState);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateTabScrollState]);

  const scrollTabs = useCallback((direction: "left" | "right") => {
    const el = tabsRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "right" ? 160 : -160,
      behavior: "smooth",
    });
  }, []);

  return (
    <section
      ref={sectionRef}
      id="features"
      className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
    >
      <div className="max-w-[920px] mx-auto px-4 sm:px-6">
        <div className="font-hand text-[13.5px] tracking-[0.16em] uppercase text-[#0B0B0F] mb-3.5">
          WHAT QUIZROPE DOES
        </div>
        <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
          Less nagging.
          <br />
          More lightbulb moments.
        </h2>
        <p className="text-[#686B78] text-[15px] sm:text-[15.5px] leading-[1.6] max-w-[520px] mx-auto mt-3.5">
          Homework explanations, playful quiz battles, and honest parent
          analytics — all inside one calm family app.
        </p>

        {/* Clean Single-Row Segmented Tab Bar (horizontal scroll + mobile-only scroll buttons) */}
        <div className="mt-8 sm:mt-9 mb-6 sm:mb-7 flex justify-center">
          <div className="relative inline-flex max-w-full rounded-full bg-[#F4F4F6] overflow-hidden">
            <div
              ref={tabsRef}
              role="tablist"
              aria-label="Core features"
              onScroll={updateTabScrollState}
              className="inline-flex flex-nowrap items-center gap-1 p-1.5 max-w-full overflow-x-auto no-scrollbar overscroll-x-contain"
            >
              {FEATURE_TABS.map((tab) => {
                const isActive = tab.key === activeKey;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={(e) => {
                      setActiveKey(tab.key);
                      e.currentTarget.scrollIntoView({
                        behavior: "smooth",
                        inline: "center",
                        block: "nearest",
                      });
                    }}
                    className={`shrink-0 whitespace-nowrap px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full border border-transparent text-[13px] sm:text-[13.5px] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0F]/30 ${
                      isActive
                        ? "bg-white text-[#0B0B0F] font-semibold shadow-[0_0_0_1px_rgba(11,11,15,0.05),0_2px_8px_rgba(15,15,25,0.07)]"
                        : "text-[#686B78] font-medium hover:text-[#0B0B0F]"
                    }`}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Mobile-only left scroll indicator & button */}
            {canScrollLeft && (
              <div className="md:hidden pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#F4F4F6] via-[#F4F4F6]/90 to-transparent flex items-center pl-1.5">
                <button
                  type="button"
                  onClick={() => scrollTabs("left")}
                  aria-label="Scroll features left"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-white text-[#0B0B0F] border border-transparent shadow-[0_0_0_1px_rgba(11,11,15,0.08),0_2px_6px_rgba(11,11,15,0.1)] inline-flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0F]/30"
                >
                  <ChevronLeft className="w-4 h-4 -ml-px" strokeWidth={2} />
                </button>
              </div>
            )}

            {/* Mobile-only right scroll indicator & button */}
            {canScrollRight && (
              <div className="md:hidden pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#F4F4F6] via-[#F4F4F6]/90 to-transparent flex items-center justify-end pr-1.5">
                <button
                  type="button"
                  onClick={() => scrollTabs("right")}
                  aria-label="Scroll features right"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-white text-[#0B0B0F] border border-transparent shadow-[0_0_0_1px_rgba(11,11,15,0.08),0_2px_6px_rgba(11,11,15,0.1)] inline-flex items-center justify-center active:scale-95 transition-transform cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0F]/30"
                >
                  <ChevronRight className="w-4 h-4 ml-px" strokeWidth={2} />
                </button>
              </div>
            )}
          </div>
        </div>

          {/* 2-Column Spotlight Card */}
          <div
            key={current.key}
            className="panel-blur-in surface-card bg-[#FAFAFA] rounded-[24px] sm:rounded-[28px] p-5 sm:p-6 md:p-9 grid grid-cols-1 md:grid-cols-[1fr_1.15fr] gap-6 sm:gap-9 items-center text-left"
          >
            <div>
              <h3 className="font-display text-[23px] sm:text-[26px] font-bold tracking-[-0.03em] leading-[1.2] text-[#0B0B0F] mb-3">
                {current.title}
              </h3>
              <p className="text-[14px] sm:text-[14.5px] text-[#686B78] leading-[1.65] mb-5">
                {current.desc}
              </p>
              <ul className="flex flex-col gap-2.5 text-[13.5px] text-[#0B0B0F] font-medium">
                {current.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className="w-[5px] h-[5px] rounded-full bg-[#0B0B0F] shrink-0 mt-[0.55em]" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Concentric Pastel Frame (26px on mobile = 18+8, 30px on sm+ = 18+12) */}
            <div className="pastel-frame rounded-[26px] sm:rounded-[30px] p-2 sm:p-3">
              {current.key === "homework" ? (
                <FeatureVisual
                  active={current.key}
                  isSectionActive={isSectionActive}
                />
              ) : (
                <div className="surface-dark-panel bg-[#0B0B0E] rounded-[18px] p-3.5 sm:p-4 text-white min-h-[246px] sm:min-h-[256px] flex flex-col justify-between gap-3">
                  <FeatureVisual
                    active={current.key}
                    isSectionActive={isSectionActive}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
    </section>
  );
});

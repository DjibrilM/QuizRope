"use client";

import { memo, useEffect, useRef, useState } from "react";
import { TOUR_ITEMS } from "@/data/landing";
import { useSectionActive } from "@/hooks/useSectionActive";

export const AppTourSection = memo(function AppTourSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const isSectionActive = useSectionActive(sectionRef);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || !isSectionActive) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TOUR_ITEMS.length);
    }, 4400);
    return () => clearInterval(id);
  }, [paused, isSectionActive]);

  const item = TOUR_ITEMS[activeIdx];

  return (
    <section
      ref={sectionRef}
      id="tour"
      className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
    >
      <div className="max-w-[920px] mx-auto px-4 sm:px-6">
        <div className="font-hand text-[13.5px] tracking-[0.16em] uppercase text-[#0B0B0F] mb-3.5">
          AND PLENTY MORE
        </div>
        <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
          One app.
          <br />
          Built for every study moment.
        </h2>
        <p className="text-[#686B78] text-[15px] sm:text-[15.5px] leading-[1.6] max-w-[520px] mx-auto mt-3.5">
          Everything kids and parents reach for after school lives in one place.
          Pick any tool to preview it.
        </p>

        {/* Clean Multi-row Pill Cloud */}
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 max-w-[720px] mx-auto mt-8 sm:mt-9 mb-3.5">
          {TOUR_ITEMS.map((t, i) => {
            const isActive = i === activeIdx;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveIdx(i);
                  setPaused(true);
                }}
                className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[12.5px] sm:text-[13px] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0F]/30 ${
                  isActive
                    ? "bg-[#0B0B0F] text-white font-semibold"
                    : "bg-[#F5F5F7] text-[#4B5563] font-medium hover:bg-[#EBEBEF] hover:text-[#0B0B0F]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="text-[10.5px] tracking-[0.14em] uppercase text-[#9A9DA9] font-semibold px-2.5 py-1.5 mb-6 hover:text-[#0B0B0F] transition-colors cursor-pointer"
        >
          {paused ? "RESUME APP TOUR" : "PAUSE APP TOUR"}
        </button>

        {/* Dark Showcase Panel inside Concentric Pastel Frame (26px mobile = 18+8, 30px sm+ = 18+12) */}
        <div className="max-w-[780px] mx-auto rounded-[26px] sm:rounded-[30px] p-2 sm:p-3 pastel-frame">
          <div className="surface-dark-panel bg-[#0D0B14] rounded-[18px] px-4 py-4 sm:px-6 sm:py-5 text-white text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 sm:pb-4 mb-3.5 sm:mb-4 border-b border-white/[0.07]">
              <span className="text-[14px] font-bold">{item.label}</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-white/[0.06] border border-transparent shadow-[0_0_0_1px_rgba(255,255,255,0.08)] text-white/75">
                {item.badge}
              </span>
            </div>

            <div
              key={item.id}
              className="panel-blur-in grid grid-cols-1 md:grid-cols-3 gap-3"
            >
              {item.cards.map((card) => (
                <div
                  key={card.title}
                  className="surface-dark-tile bg-[#161221] rounded-[14px] p-4"
                >
                  <span className="text-[10.5px] font-bold tracking-[0.08em] text-[#9CA3AF] mb-2 inline-block">
                    {card.kicker}
                  </span>
                  <h4 className="text-[15px] font-bold text-[#F9FAFB] mb-1">
                    {card.title}
                  </h4>
                  <p className="text-[12.5px] text-[#9CA3AF] leading-[1.45]">
                    {card.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

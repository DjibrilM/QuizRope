"use client";

import { memo, useState } from "react";
import { Plus } from "lucide-react";
import { FAQ_ITEMS } from "@/data/landing";

export const FaqAccordion = memo(function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-16 sm:py-24 border-t border-[#EAECEF] text-center"
    >
      <div className="max-w-[920px] mx-auto px-4 sm:px-6">
        <div className="font-hand text-[13.5px] tracking-[0.16em] uppercase text-[#0B0B0F] mb-3.5">
          QUESTIONS
        </div>
        <h2 className="font-display font-bold tracking-[-0.035em] leading-[1.12] text-[clamp(30px,4.2vw,44px)] text-[#0B0B0F]">
          Quick answers.
        </h2>

        <div className="max-w-[680px] mx-auto mt-9 flex flex-col gap-2.5 text-left">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="surface-card-interactive rounded-[18px] bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full pl-5 pr-[18px] py-4.5 flex items-center justify-between gap-4 text-[14.5px] font-semibold text-[#0B0B0F] text-left cursor-pointer"
                >
                  <span>{item.q}</span>
                  <Plus
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-45 text-[#0B0B0F]" : "text-[#9A9DA9]"
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4.5 text-[14px] text-[#686B78] leading-[1.65]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});

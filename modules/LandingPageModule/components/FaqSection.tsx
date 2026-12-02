"use client";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FAQ_ITEMS } from "../landing-shared";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section
      id="faq"
      className="py-16 lg:py-24 bg-white border-b border-border relative overflow-hidden"
    >
      {/* High-Resolution Crisp White Speckled Paper Texture Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[url('/white-speckled-paper.svg')] bg-repeat bg-[length:450px_450px] pointer-events-none z-0"
      />

      {/* Decorative Ribbon Doodle (Top-Right corner of section) */}
      <svg
        aria-hidden="true"
        className="hidden md:block absolute top-6 right-[3%] w-16 h-12 text-blue-200/50 pointer-events-none drop-shadow-xs rotate-[16deg] animate-doodle-2"
        viewBox="0 0 68 48"
        fill="none"
      >
        <path
          d="M6 34C18 18 24 8 14 6C4 4 8 22 24 24C40 26 48 12 62 10"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Heading & Support Copy */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <h2 className="text-[34px] sm:text-[42px] lg:text-[46px] font-black text-text tracking-tight leading-[1.12]">
              Hal yang sering ditanyakan
            </h2>
            <p className="text-[15px] sm:text-[16px] text-text-body leading-relaxed max-w-sm">
              Punya pertanyaan lain seputar tryout, paket, atau kendala teknis?
              Hubungi kami langsung di{" "}
              <a
                href="mailto:team@jituptn.com"
                className="font-bold text-primary hover:text-blue-700 underline underline-offset-4 decoration-2 transition-colors inline-block"
              >
                team@jituptn.com
              </a>
              .
            </p>

            {/* Hand-drawn Yellow Ribbon Doodle Accessory */}
            <div className="pt-2 select-none">
              <svg
                aria-hidden="true"
                className="w-16 h-13 sm:w-20 sm:h-16 text-[#FFD13B] pointer-events-none drop-shadow-xs rotate-[-8deg] animate-doodle-1"
                viewBox="0 0 68 48"
                fill="none"
              >
                <path
                  d="M8 38C22 34 38 18 30 8C22 -2 12 14 30 22C48 30 58 16 66 10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Right Column: Clean Accordion List */}
          <div className="lg:col-span-7 border-t border-border/80">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div
                  key={idx}
                  className="border-b border-border/80 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xs"
                    aria-expanded={isOpen}
                  >
                    <span className="text-[16px] sm:text-[18px] font-bold text-text group-hover:text-primary transition-colors leading-snug">
                      {item.question}
                    </span>
                    <div
                      className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-text-muted group-hover:text-text transition-all duration-200 ${
                        isOpen ? "rotate-45 text-primary" : ""
                      }`}
                    >
                      <Plus className="w-5 h-5 stroke-[2.25]" />
                    </div>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100 pb-6"
                        : "grid-rows-[0fr] opacity-0 pb-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-[15px] sm:text-[16px] text-text-body leading-relaxed max-w-2xl">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

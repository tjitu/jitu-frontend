"use client";
import Image from "next/image";
import { PTN_CAMPUSES } from "../landing-shared";

export function PtnAcceptanceMarquee() {
  // 2 sets of 12 items (24 items total) ensures seamless -50% translateX loop on all screens
  const halfList = [...PTN_CAMPUSES, ...PTN_CAMPUSES];
  const marqueeList = [...halfList, ...halfList];

  return (
    <section
      aria-label="Kampus penerima pengguna Jitu"
      className="py-8 sm:py-10 lg:py-12 bg-surface/60 border-b border-border/80 relative overflow-hidden"
    >
      {/* Scoped CSS to ensure 100% bulletproof horizontal flex layout & smooth continuous loop */}
      <style>{`
        @keyframes jitu-marquee-roll {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }
        .jitu-marquee-belt {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: nowrap !important;
          width: max-content !important;
          animation: jitu-marquee-roll 35s linear infinite;
          will-change: transform;
        }
        .jitu-marquee-belt:hover {
          animation-play-state: paused !important;
        }
        .jitu-marquee-fade {
          -webkit-mask-image: linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%);
          mask-image: linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%);
        }
      `}</style>

      {/* Subtle Paper Texture Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[url('/white-speckled-paper.svg')] opacity-60 bg-repeat bg-[length:450px_450px] pointer-events-none z-0"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 space-y-6">
        <p className="text-center text-[12px] sm:text-[13px] font-bold text-text-muted uppercase tracking-[0.2em]">
          Pengguna kami sudah diterima di:
        </p>

        {/* Horizontal Infinite Conveyor Belt with Left & Right Gradient Fade Mask */}
        <div className="jitu-marquee-fade relative w-full overflow-hidden py-2">
          <div
            className="jitu-marquee-belt flex flex-row flex-nowrap items-center w-max gap-12 sm:gap-16 lg:gap-20 py-3 select-none"
            style={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "nowrap",
              width: "max-content",
              animation: "jitu-marquee-roll 35s linear infinite",
            }}
          >
            {marqueeList.map((ptn, idx) => (
              <div
                key={`${ptn.acronym}-${idx}`}
                className="flex items-center justify-center shrink-0 group transition-all duration-300 cursor-pointer p-1"
                style={{ flexShrink: 0 }}
                title={`${ptn.name} (${ptn.acronym})`}
              >
                <div className="relative h-14 w-14 sm:h-18 sm:w-18 md:h-20 md:w-20 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-115">
                  <Image
                    src={ptn.src}
                    alt={ptn.name}
                    fill
                    sizes="80px"
                    className="max-h-full max-w-full object-contain filter grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300 drop-shadow-xs group-hover:drop-shadow-md"
                    loading="lazy"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

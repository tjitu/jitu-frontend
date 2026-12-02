"use client";
import { useEffect, useRef, useState } from "react";

export function CounterStat({
  target,
  label,
  suffix = "+",
}: {
  target: number;
  label: string;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!("IntersectionObserver" in window)) {
      const fallbackFrame = requestAnimationFrame(() => setHasAnimated(true));
      return () => cancelAnimationFrame(fallbackFrame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasAnimated) return;

    let startTime: number | null = null;
    const duration = 1800; // ms
    let animationFrameId: number;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(easeOutCubic(progress) * target);
      setCount(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [hasAnimated, target]);

  const formatted = new Intl.NumberFormat("id-ID").format(count);

  return (
    <div
      ref={ref}
      aria-label={`${target}${suffix} ${label}`}
      className="flex flex-col items-center text-center px-4 py-4 sm:py-2"
    >
      <div className="text-[32px] sm:text-[38px] lg:text-[42px] font-black text-text tracking-tight leading-none flex items-baseline justify-center">
        <span>{formatted}</span>
        <span className="text-[0.68em] font-bold text-blue-700 ml-0.5 sm:ml-1 select-none">
          {suffix}
        </span>
      </div>
      <div className="text-[13px] sm:text-[14px] font-semibold text-text-muted mt-2 tracking-normal">
        {label}
      </div>
    </div>
  );
}

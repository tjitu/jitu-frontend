"use client";
import { BlueYellowDoodles } from "./components/BlueYellowDoodles";
import { CoinPricingSection } from "./components/CoinPricingSection";
import { FaqSection } from "./components/FaqSection";
import { HeroStatsBar } from "./components/HeroStatsBar";
import { LandingFooter } from "./components/LandingFooter";
import { LandingNav } from "./components/LandingNav";
import { Metode3PSection } from "./components/Metode3PSection";
import { PtnAcceptanceMarquee } from "./components/PtnAcceptanceMarquee";
import { RocketCloudPixelIllustration } from "./components/RocketCloudPixelIllustration";

import { useSession } from "@/lib/auth-client";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TryoutScheduleSection } from "./components/TryoutScheduleSection";
import type { LandingPromotion, LandingShopPackage } from "./landing-shared";

const LandingPageModule = () => {
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session);

  const [activePromo, setActivePromo] = useState<LandingPromotion | null>(null);

  useEffect(() => {
    fetch("/api/proxy/shop/packages")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LandingShopPackage[]) => {
        if (!Array.isArray(data)) return;
        const coinPacks: NonNullable<LandingPromotion["packDiscounts"]> = {};
        data.forEach((p) => {
          if (!p.name?.toLowerCase().includes("pass")) {
            coinPacks[p.tokenAmount] = {
              finalPrice: p.price,
              originalPrice: p.originalPrice || p.price,
              savings: p.savings || 0,
              badge: p.badgeText,
              badgeStyle: p.badgeStyle,
              campaignName: p.campaignName,
            };
          }
        });

        const activeItem = data.find((p) => p.campaignName || p.badgeText);
        if (activeItem) {
          setActivePromo({
            campaignName: activeItem.campaignName,
            badgeText: activeItem.badgeText,
            badgeStyle: activeItem.badgeStyle,
            packDiscounts: coinPacks,
          });
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-bg text-text-body flex flex-col selection:bg-yellow-200 selection:text-ink-900 relative">
      {/* 1. Navigation */}
      <LandingNav isLoggedIn={isLoggedIn} />

      <main className="flex-1">
        {/* ================================================================== */}
        {/* 2. Hero Section: Rocket Piercing Clouds + Blue/Yellow Doodles      */}
        {/* ================================================================== */}
        <section className="relative py-12 lg:py-20 border-b border-border bg-white overflow-hidden">
          {/* High-Resolution Crisp White Speckled Paper Texture Background (Calibrated for Hero) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[url('/white-speckled-paper-hero.svg')] bg-repeat bg-[length:450px_450px] pointer-events-none z-0"
          />

          {/* Blue & Yellow Doodle Accessories (Image 2 Reference) */}
          <BlueYellowDoodles />

          <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column: Authentic Copy (Strict 4 Lines) */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 h-7 px-3 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[12px] font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Teman Persiapan Masuk PTN 2026/2027</span>
                </div>

                {/* H1: Headline (Gedean dikit lagi: 48px sweet spot) */}
                <h1 className="text-[30px] sm:text-[38px] md:text-[44px] lg:text-[42px] xl:text-[48px] font-extrabold tracking-[-0.035em] text-text leading-[1.18] flex flex-col gap-2">
                  <span className="whitespace-normal sm:whitespace-nowrap">
                    Tryout SNBT Gratis,
                  </span>
                  <span className="whitespace-normal sm:whitespace-nowrap">
                    Demi{" "}
                    <span className="hashtag-select-badge bg-[#FFD13B] text-black font-black px-2 py-0.5 rounded-xs inline-block selection:bg-[#FFC81F] selection:text-black">
                      #RaihKampusImpian
                    </span>
                    .
                  </span>
                </h1>

                {/* Support Line (WRITING.md §4 & §7) */}
                <p className="text-[17px] sm:text-[18px] text-text-body leading-[1.6] max-w-[56ch]">
                  Latihan SNBT jadi lebih terarah dengan tryout mingguan dari
                  JITU. Selesai mengerjakan, langsung cek hasil jawabanmu. Akses
                  skor IRT dan pembahasan lengkap hanya dengan 1 coin!
                </p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <Link
                    href={isLoggedIn ? "/dashboard" : "/register"}
                    className="min-h-[48px] px-6 py-3 rounded-md bg-primary text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-hover active:bg-primary-pressed transition-colors duration-[120ms] shadow-sm"
                  >
                    <span>{isLoggedIn ? "Buka tryout" : "Daftar gratis"}</span>
                    <ArrowRight
                      className="w-4 h-4 stroke-[2]"
                      aria-hidden="true"
                    />
                  </Link>

                  <a
                    href="#jadwal"
                    className="min-h-[48px] px-6 py-3 rounded-md border border-border bg-surface text-text text-[15px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-surface-muted transition-colors duration-[120ms]"
                  >
                    <span>Lihat jadwal</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Pure Pixel Art Rocket (Border-less, no tacky SVG clouds) */}
              <div className="lg:col-span-6 flex items-center justify-center">
                <RocketCloudPixelIllustration />
              </div>
            </div>

            {/* 3. Hero Section Animated Stats: 50+ Paket Soal · 700+ Materi · 15.000+ Soal UTBK/Masuk PTN */}
            <HeroStatsBar />
          </div>
        </section>

        {/* ================================================================== */}
        {/* 2. Social Proof: Kampus Penerima Pengguna Jitu (Infinite Marquee)  */}
        {/* ================================================================== */}
        <PtnAcceptanceMarquee />

        {/* ================================================================== */}
        {/* 2b. Metode 3P Jitu: Pahami · Praktik · Pantau (Penjelasan Utama)   */}
        {/* ================================================================== */}
        <Metode3PSection />

        {/* ================================================================== */}
        {/* 4. Schedule — Jadwal Tryout (WRITING.md §7)                       */}
        {/* ================================================================== */}
        <TryoutScheduleSection />

        {/* ================================================================== */}
        {/* 5. Pricing — Harga & Paket Coin (DESIGN.md §5 & WRITING.md §7)     */}
        {/* ================================================================== */}
        <CoinPricingSection activePromo={activePromo} isLoggedIn={isLoggedIn} />

        {/* ================================================================== */}
        {/* 7. FAQ (2-Column Accordion Layout + Thinking Mascot)               */}
        {/* ================================================================== */}
        <FaqSection />
      </main>

      {/* ================================================================== */}
      {/* 9. Modern Editorial Footer (Matches Pepete Reference Layout)       */}
      {/* ================================================================== */}
      <LandingFooter />
    </div>
  );
};

export default LandingPageModule;

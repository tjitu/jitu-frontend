"use client";
import { PixelCoin } from "@/components/ui/pixel-coin";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { QUOTA_PACKS } from "../landing-shared";
import { formatRupiah } from "./formatRupiah";

type Props = {
  activePromo: {
    campaignName?: string;
    badgeText?: string;
    badgeStyle?: string;
    packDiscounts?: Record<
      number,
      {
        finalPrice: number;
        originalPrice: number;
        savings: number;
        badge?: string;
        badgeStyle?: string;
        campaignName?: string;
      }
    >;
  } | null;
  isLoggedIn: boolean;
};

export function CoinPricingSection({ activePromo, isLoggedIn }: Props) {
  return (
    <section
      id="harga"
      className="py-16 lg:py-24 bg-white border-b border-border relative overflow-hidden"
    >
      {/* High-Resolution Crisp White Speckled Paper Texture Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[url('/white-speckled-paper.svg')] bg-repeat bg-[length:450px_450px] pointer-events-none z-0"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 space-y-10">
        <div className="space-y-2 max-w-xl">
          <div className="text-label text-primary">Pilihan Akses Belajar</div>
          <h2 className="text-h1 text-text">Fleksibel sesuai kebutuhanmu</h2>
          <p className="text-[17px] text-text-body">
            Pelajari pembahasan tryout pakai coin. Latihan soal lengkap gratis
            untuk semua pengguna.
          </p>
        </div>

        {/* 4 Plan Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {QUOTA_PACKS.map((pack) => {
            const promo = activePromo?.packDiscounts?.[pack.quota];
            const isRecommended = Boolean(pack.isBestValue);
            const finalPrice = promo ? promo.finalPrice : pack.totalPrice;
            const originalPrice =
              promo && promo.savings > 0 ? promo.originalPrice : null;

            return (
              <div
                key={pack.id}
                className={`rounded-xl p-6 flex flex-col justify-between gap-6 transition-colors duration-[120ms] ${
                  isRecommended
                    ? "bg-blue-50/50 border-2 border-primary"
                    : "bg-surface border border-border hover:border-blue-300"
                }`}
              >
                <div className="space-y-4">
                  {/* Top Header & Ribbon */}
                  <div className="flex items-center justify-between gap-2 min-h-[24px]">
                    <div className="inline-flex items-center gap-2">
                      <PixelCoin size={22} />
                      <span className="text-[20px] font-bold text-text tabular-nums">
                        {pack.quota} coin
                      </span>
                    </div>
                    {promo?.campaignName || promo?.badge ? (
                      <span
                        className={`h-6 px-2.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide inline-flex items-center shadow-xs ${
                          promo.badgeStyle === "RED_FIRE"
                            ? "bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 text-white"
                            : promo.badgeStyle === "GOLD_PREMIUM"
                              ? "bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-black font-black"
                              : promo.badgeStyle === "EMERALD_SAVE"
                                ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 text-white"
                                : promo.badgeStyle === "CYAN_ELECTRIC"
                                  ? "bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 text-white"
                                  : promo.badgeStyle === "PURPLE_ROYAL"
                                    ? "bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 text-white"
                                    : isRecommended
                                      ? "bg-yellow-300 text-ink-900"
                                      : "bg-primary text-white"
                        }`}
                      >
                        {promo.badge || promo.campaignName}
                      </span>
                    ) : isRecommended ? (
                      <span className="h-6 px-2.5 rounded-full bg-yellow-300 text-ink-900 text-[11px] font-bold inline-flex items-center">
                        Paling hemat
                      </span>
                    ) : null}
                  </div>

                  {/* Price */}
                  <div className="pt-2 border-t border-ink-100">
                    {originalPrice && (
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs line-through text-text-muted font-medium tabular-nums">
                          {formatRupiah(originalPrice)}
                        </span>
                        <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded">
                          Hemat {formatRupiah(promo?.savings || 0)}
                        </span>
                      </div>
                    )}
                    <div className="text-[28px] font-bold text-text leading-tight tabular-nums">
                      {formatRupiah(finalPrice)}
                    </div>
                  </div>

                  <p className="text-[13px] text-text-body leading-relaxed">
                    {pack.note}
                  </p>
                </div>

                <Link
                  href={isLoggedIn ? "/shop" : "/register"}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-md text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-[120ms] ${
                    isRecommended
                      ? "bg-primary text-white hover:bg-primary-hover active:bg-primary-pressed"
                      : "border border-border bg-surface text-text hover:bg-surface-muted"
                  }`}
                >
                  <span>Pilih paket</span>
                  <ArrowRight
                    className="w-4 h-4 stroke-[2]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

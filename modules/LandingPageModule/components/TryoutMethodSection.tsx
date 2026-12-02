"use client";
import { ArrowRight, Check, Lightbulb } from "lucide-react";
import Link from "next/link";

export function TryoutMethodSection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
      {/* Left: Copy & Value Proposition */}
      <div className="lg:col-span-5 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-300/80 text-[12px] font-bold">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span>03 · Pantau</span>
        </div>

        <h3 className="text-[26px] sm:text-[32px] font-extrabold text-text tracking-tight leading-snug">
          Tryout berkala dengan penilaian sistem IRT
        </h3>

        <p className="text-[15px] sm:text-[16px] text-text-body leading-relaxed">
          Simulasi penuh 7 subtes dengan batas waktu asli SNBT. Begitu selesai,
          jumlah benar, salah, dan kosong langsung muncul. Kunci jawaban dan
          skor IRT dibuka hanya dengan 1 coin.
        </p>

        <ul className="space-y-3 text-[14px] text-text-body">
          <li className="flex items-start gap-2.5">
            <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <span>
              Skor IRT tiap subtes (TPS, Literasi Indo & Inggris, Penalaran
              Matematika)
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <span>Peringkat nasional dan analisis peluang jurusan impian</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <span>
              Kunci jawaban dan pembahasan langkah demi langkah tiap butir
            </span>
          </li>
        </ul>

        <div className="pt-2">
          <a
            href="#jadwal"
            className="inline-flex items-center gap-2 text-primary font-bold text-[15px] hover:text-primary-hover hover:underline"
          >
            <span>Lihat jadwal tryout buka</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </a>
        </div>
      </div>

      {/* Right: Scorecard Mockup */}
      <div className="lg:col-span-7">
        <div className="rounded-3xl bg-blue-50/80 p-5 sm:p-8 lg:p-10 flex items-center justify-center min-h-[480px] sm:min-h-[520px] lg:min-h-[540px]">
          <div className="w-full max-w-[380px] sm:max-w-[400px] bg-surface rounded-2xl border border-border shadow-md overflow-hidden transition-transform hover:-translate-y-1 duration-300">
            {/* Header Score Card */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-blue-100">
                <span>Try Out Akbar UTBK</span>
                <span className="font-mono bg-white/20 px-2 py-0.5 rounded text-[10px]">
                  7 Subtes
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[38px] font-black tracking-tight leading-none">
                    688
                  </div>
                  <div className="text-[11px] text-blue-200 mt-1">
                    Skor Rata-rata IRT
                  </div>
                </div>

                <div className="w-13 h-13 rounded-full border-[3px] border-emerald-400 bg-white/10 flex flex-col items-center justify-center text-center shrink-0">
                  <span className="text-[12px] font-extrabold leading-none">
                    74%
                  </span>
                  <span className="text-[8px] font-medium text-blue-200 leading-none mt-0.5">
                    benar
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/25 text-emerald-200 text-[10px] font-bold border border-emerald-400/30">
                <span>↑ +38 dari tryout sebelumnya</span>
              </div>
            </div>

            {/* Subtest IRT Progress Bars */}
            <div className="p-4 space-y-2.5 bg-surface">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-text">Grafik Subtes IRT</span>
                <span className="text-[10px] font-mono text-text-muted">
                  Skor
                </span>
              </div>

              {/* Subtest 1 */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text font-medium">Penalaran Umum</span>
                  <span className="font-bold text-text">688</span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full w-[86%]" />
                </div>
              </div>

              {/* Subtest 2 */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text font-medium">
                    Pengetahuan & Pemahaman Umum
                  </span>
                  <span className="font-bold text-text">671</span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full w-[82%]" />
                </div>
              </div>

              {/* Subtest 3 */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text font-medium">
                    Pemahaman Bacaan & Menulis
                  </span>
                  <span className="font-bold text-text">652</span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full w-[78%]" />
                </div>
              </div>

              {/* Subtest 4 */}
              <div className="space-y-0.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-text font-medium">
                    Pengetahuan Kuantitatif
                  </span>
                  <span className="font-bold text-amber-600">594</span>
                </div>
                <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full w-[64%]" />
                </div>
              </div>
            </div>

            {/* Diagnostics Note */}
            <div className="p-3.5 pt-0 space-y-2 bg-surface">
              <div className="text-[11px] font-bold text-text">
                Perlu Dipelajari
              </div>

              <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-2.5 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-[11px] font-bold text-amber-950">
                    Paling banyak belum tepat di Barisan Aritmetika
                  </div>
                  <div className="text-[10px] text-amber-800 leading-tight mt-0.5">
                    6 dari 9 jawaban belum tepat di Pengetahuan Kuantitatif ada
                    di konsep ini.
                  </div>
                </div>
              </div>

              <div className="bg-surface-muted/60 rounded-xl border border-border/80 p-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold text-text">
                    Barisan dan Deret Aritmetika
                  </div>
                  <div className="text-[10px] text-text-muted mt-0.5">
                    6 belum tepat · Berkembang
                  </div>
                </div>
                <Link
                  href="/register"
                  className="px-3 py-1 rounded-md bg-white border border-border text-[11px] font-bold text-ink-900 hover:bg-surface-muted shadow-2xs shrink-0"
                >
                  Latih
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

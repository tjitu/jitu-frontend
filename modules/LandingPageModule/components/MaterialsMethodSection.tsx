"use client";
import { ArrowRight, Check, Play } from "lucide-react";
import Link from "next/link";

export function MaterialsMethodSection() {
  return (
    <div
      id="belajar"
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center scroll-mt-24"
    >
      {/* Left: Copy & Value Proposition */}
      <div className="lg:col-span-5 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 text-[12px] font-bold">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          <span>01 · Pahami</span>
        </div>

        <h3 className="text-[26px] sm:text-[32px] font-extrabold text-text tracking-tight leading-snug">
          Materi konsep yang tersusun rapi per bab
        </h3>

        <p className="text-[15px] sm:text-[16px] text-text-body leading-relaxed">
          Video materi dan ringkasan disusun per bab materi, bukan potongan
          lepas. Kamu pelajari konsep dasarnya, rumus cepatnya, sampai tipe soal
          yang paling sering keluar di SNBT.
        </p>

        <ul className="space-y-3 text-[14px] text-text-body">
          <li className="flex items-start gap-2.5">
            <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Video ringkas to-the-point per subtes TPS dan Literasi</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Ringkasan rumus praktis dan pola soal yang sering keluar
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Progres tiap bab tersimpan otomatis di akunmu</span>
          </li>
        </ul>

        <div className="pt-2">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 text-primary font-bold text-[15px] hover:text-primary-hover hover:underline"
          >
            <span>Mulai pelajari materi</span>
            <ArrowRight className="w-4 h-4 stroke-[2]" />
          </Link>
        </div>
      </div>

      {/* Right: Video & Playlist Mockup */}
      <div className="lg:col-span-7">
        <div className="rounded-3xl bg-amber-50/80 p-5 sm:p-8 lg:p-10 flex items-center justify-center min-h-[480px] sm:min-h-[520px] lg:min-h-[540px]">
          <div className="w-full max-w-[380px] sm:max-w-[400px] bg-surface rounded-2xl border border-border shadow-md overflow-hidden transition-transform hover:-translate-y-1 duration-300">
            {/* Video Screen Preview */}
            <div className="relative w-full aspect-video bg-[#151B2B] flex flex-col items-center justify-center text-white overflow-hidden p-3.5 select-none">
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#93BAFF_1px,transparent_1px)] [background-size:16px_16px]" />
              <div className="relative z-10 text-center space-y-0.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-blue-300">
                  Barisan Aritmetika
                </div>
                <div className="font-mono text-[15px] sm:text-[17px] font-bold text-yellow-300 tracking-wide">
                  U<sub>n</sub> = a + (n - 1)b
                </div>
                <div className="text-[10px] font-mono text-blue-200">
                  a = 2 · b = 8 · n = 10
                </div>
              </div>

              {/* Play Button */}
              <div className="relative z-10 mt-2.5 w-11 h-11 rounded-full bg-primary/95 text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer">
                <Play className="w-4 h-4 ml-0.5 fill-white" />
              </div>

              <div className="absolute top-2.5 left-3 px-2 py-0.5 rounded bg-black/50 text-[10px] font-bold font-mono tracking-wider text-white/90">
                jitu<span className="text-primary">.</span>
              </div>
              <div className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono text-white/90">
                05:37
              </div>
            </div>

            {/* Header Information */}
            <div className="p-3.5 border-b border-border/70 bg-surface">
              <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                Pengetahuan Kuantitatif
              </div>
              <div className="text-[14px] font-bold text-text mt-0.5">
                Barisan dan Deret Aritmetika
              </div>
              <div className="mt-2 w-full bg-surface-muted rounded-full h-1.5 overflow-hidden">
                <div className="bg-primary h-full w-[45%] rounded-full" />
              </div>
            </div>

            {/* Playlist Module */}
            <div className="p-2.5 space-y-1.5 bg-bg/40">
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Play className="w-3 h-3 ml-0.5 fill-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold truncate">
                    1. Konsep Dasar Barisan Aritmetika
                  </div>
                  <div className="text-[10px] text-emerald-700">
                    Sedang diputar · 6 menit
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface border border-border/60 hover:bg-surface-muted transition-colors">
                <div className="w-6 h-6 rounded-lg bg-surface-muted text-text-muted flex items-center justify-center shrink-0 border border-border">
                  <Play className="w-3 h-3 ml-0.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-text truncate">
                    2. Rumus Beda & Suku ke-n
                  </div>
                  <div className="text-[10px] text-text-muted">
                    Video · 7 menit
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-surface border border-border/60 hover:bg-surface-muted transition-colors">
                <div className="w-6 h-6 rounded-lg bg-surface-muted text-text-muted flex items-center justify-center shrink-0 border border-border">
                  <Play className="w-3 h-3 ml-0.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-text truncate">
                    3. Analisis Soal Cerita SNBT
                  </div>
                  <div className="text-[10px] text-text-muted">
                    Video · 8 menit
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";
import { ArrowRight, Check, CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import { MaterialsMethodSection } from "./MaterialsMethodSection";
import { TryoutMethodSection } from "./TryoutMethodSection";

export function Metode3PSection() {
  return (
    <section
      id="metode-3p"
      className="py-20 lg:py-28 bg-white border-b border-border relative overflow-hidden"
    >
      {/* High-Resolution Crisp White Speckled Paper Texture Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[url('/white-speckled-paper.svg')] bg-repeat bg-[length:450px_450px] pointer-events-none z-0"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 space-y-20 lg:space-y-28">
        {/* Section Heading */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 h-7 px-3 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[12px] font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>Alur Belajar Terarah</span>
          </div>
          <h2 className="text-[32px] sm:text-[40px] lg:text-[46px] font-black text-text tracking-tight leading-[1.2]">
            3P:{" "}
            <span className="hashtag-select-badge bg-[#FFD13B] text-black font-black px-2 py-0.5 rounded-xs box-decoration-clone !inline selection:bg-[#FFC81F] selection:text-black">
              Pahami, Praktik, Pantau
            </span>
            .
          </h2>
          <p className="text-[17px] sm:text-[18px] text-text-body leading-relaxed">
            Metode persiapan masuk PTN yang terstruktur. Kamu kuasai konsepnya,
            drill latihannya, dan pantau progres skor IRT-mu setiap minggu.
          </p>
        </div>

        {/* ================================================================== */}
        {/* 01. Pahami: Materi Konsep Terstruktur per Bab                      */}
        {/* ================================================================== */}
        <MaterialsMethodSection />

        {/* ================================================================== */}
        {/* 02. Praktik: Drill Soal yang Mengikuti Kemampuanmu                */}
        {/* ================================================================== */}
        <div
          id="latihan"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center scroll-mt-24"
        >
          {/* Left on Desktop: Drill Question UI Mockup */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="rounded-3xl bg-emerald-50/80 p-5 sm:p-8 lg:p-10 flex items-center justify-center min-h-[480px] sm:min-h-[520px] lg:min-h-[540px]">
              <div className="w-full max-w-[380px] sm:max-w-[400px] bg-surface rounded-2xl border border-border shadow-md p-4 sm:p-6 space-y-3.5 transition-transform hover:-translate-y-1 duration-300">
                {/* Header Subtest & Segmented Progress */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-text">
                      Pengetahuan Kuantitatif
                    </span>
                    <span className="font-mono text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-md text-[10px]">
                      Soal 4 dari 5
                    </span>
                  </div>
                  {/* 5-Segment Progress Bar */}
                  <div className="grid grid-cols-5 gap-1.5">
                    <div className="h-1.5 bg-emerald-500 rounded-full" />
                    <div className="h-1.5 bg-emerald-500 rounded-full" />
                    <div className="h-1.5 bg-emerald-500 rounded-full" />
                    <div className="h-1.5 bg-emerald-500 rounded-full" />
                    <div className="h-1.5 bg-border rounded-full" />
                  </div>
                </div>

                {/* Question Box */}
                <div className="bg-surface-muted/60 rounded-xl p-3 border border-border/60 text-[13px] text-text leading-relaxed font-medium">
                  Suku ke-10 dari barisan 2, 10, 18, 26, ... adalah ...
                </div>

                {/* Multiple Choice Options */}
                <div className="space-y-1.5">
                  {["A. 58", "B. 66", "C. 72"].map((opt) => (
                    <div
                      key={opt}
                      className="px-3 py-2 rounded-xl border border-border text-[12px] text-text bg-surface hover:bg-surface-muted transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <span>{opt}</span>
                    </div>
                  ))}

                  {/* Option D (Active Selected) */}
                  <div className="px-3 py-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 text-[12px] text-emerald-950 font-bold flex items-center justify-between shadow-xs">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>D. 74</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-200/80 px-2 py-0.5 rounded-md">
                      Jawabanmu
                    </span>
                  </div>

                  <div className="px-3 py-2 rounded-xl border border-border text-[12px] text-text bg-surface hover:bg-surface-muted transition-colors flex items-center justify-between cursor-pointer">
                    <span>E. 82</span>
                  </div>
                </div>

                {/* Instant Feedback Banner */}
                <div className="rounded-xl bg-emerald-100/80 border border-emerald-300 p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12px] font-extrabold text-emerald-950 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                      <span>Benar! Penjelasan terbuka.</span>
                    </div>
                    <div className="text-[10px] font-medium text-emerald-800 mt-0.5">
                      Tingkat materi: 34% → 41%
                    </div>
                  </div>
                  <button
                    type="button"
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 shadow-xs"
                  >
                    <span>Lanjut</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right on Desktop: Copy & Value Proposition */}
          <div className="lg:col-span-5 space-y-6 order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300/80 text-[12px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>02 · Praktik</span>
            </div>

            <h3 className="text-[26px] sm:text-[32px] font-extrabold text-text tracking-tight leading-snug">
              Drill soal yang mengikuti kemampuanmu
            </h3>

            <p className="text-[15px] sm:text-[16px] text-text-body leading-relaxed">
              Latihan adaptif per subtes. Tingkat kesulitan menyesuaikan
              penguasaanmu, jawaban langsung dinilai seketika, dan kamu bisa
              tahu di bab mana yang masih perlu diperkuat.
            </p>

            <ul className="space-y-3 text-[14px] text-text-body">
              <li className="flex items-start gap-2.5">
                <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Penguasaan tiap konsep terlacak secara rinci</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Jawaban langsung dinilai tanpa perlu tunggu sesi selesai
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Bisa dicoba gratis setiap hari untuk bangun kebiasaan
                </span>
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-primary font-bold text-[15px] hover:text-primary-hover hover:underline"
              >
                <span>Coba latihan soal gratis</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </Link>
            </div>
          </div>
        </div>

        {/* ================================================================== */}
        {/* 03. Pantau: Tryout Berkala dengan Penilaian IRT Resmi              */}
        {/* ================================================================== */}
        <TryoutMethodSection />
      </div>
    </section>
  );
}

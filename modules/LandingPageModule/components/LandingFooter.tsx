"use client";
import Image from "next/image";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="bg-[#0C1F52] text-white pt-14 sm:pt-16 lg:pt-20 pb-8 sm:pb-12 lg:pb-16 relative overflow-hidden border-t border-blue-900/50">
      {/* Background Photo from /careers with Deepened Blue Gradient Tint */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <Image
          src="/hiring-header-photo.jpg"
          alt=""
          fill
          sizes="100vw"
          loading="lazy"
          className="w-full h-full object-cover object-center filter saturate-125 contrast-110 brightness-95"
        />
        {/* Deepened Blue Multiply Layer */}
        <div className="absolute inset-0 bg-[#1D44B8]/82 mix-blend-multiply" />
        {/* Smooth Gradient: Rich deep blue flowing to midnight navy */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#122F82]/85 via-[#183EA6]/78 to-[#08153A]/92" />
        {/* Vignette Shadow for added depth and contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/15" />
        {/* Subtle Paper / Grain Texture Background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[url('/white-speckled-paper.svg')] opacity-[0.04] bg-repeat bg-[length:450px_450px]"
        />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 space-y-10 sm:space-y-12">
        {/* Top Row: Horizontal Navigation Links (Matching Pepete Reference Style) */}
        <div className="pb-2">
          <nav className="flex flex-wrap items-center gap-x-6 sm:gap-x-7 gap-y-3 text-[14px] sm:text-[15px] font-medium text-blue-100">
            <a
              href="#harga"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              Harga
            </a>
            <a
              href="#jadwal"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              Jadwal
            </a>
            <a
              href="#faq"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              FAQ
            </a>
            <Link
              href="/careers"
              className="text-yellow-300 hover:text-yellow-200 font-semibold underline underline-offset-4 decoration-yellow-400/60 hover:decoration-yellow-300 transition-all"
            >
              Open Hiring 2026
            </Link>
            <Link
              href="/login"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              Daftar gratis
            </Link>
            <Link
              href="/syarat-ketentuan"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              Syarat & Ketentuan
            </Link>
            <Link
              href="/kebijakan-privasi"
              className="hover:text-white underline underline-offset-4 decoration-blue-400/50 hover:decoration-white transition-all"
            >
              Privasi
            </Link>
          </nav>
        </div>

        {/* Middle Row: Contacts (Left) + Copyright (Right) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] sm:text-[14px] text-blue-200/90 pt-6 border-t border-blue-400/30">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>
              Email{" "}
              <a
                href="mailto:team@jituptn.com"
                className="text-white hover:text-yellow-300 underline underline-offset-4 decoration-blue-300/60 transition-colors"
              >
                team@jituptn.com
              </a>
            </span>
          </div>

          <div className="text-[13px] text-blue-200/90 font-medium">
            © 2026 Jitu Edukasi
          </div>
        </div>

        {/* Bottom Row: Giant Brand Wordmark (Fully Visible, Not Cut Off) */}
        <div className="pt-4 sm:pt-6 select-none pointer-events-none">
          <div className="text-[76px] sm:text-[150px] md:text-[210px] lg:text-[270px] xl:text-[310px] font-black tracking-tighter text-white/95 leading-[0.95] select-none text-left">
            jitu<span className="text-yellow-400">.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

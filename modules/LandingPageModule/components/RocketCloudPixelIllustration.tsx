"use client";
import Image from "next/image";

export function RocketCloudPixelIllustration() {
  return (
    <div className="relative w-full max-w-[620px] mx-auto lg:ml-auto select-none flex items-center justify-center">
      {/* 1. Ambient Cosmic Aura (Soft breathing background depth) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 max-w-[520px] max-h-[420px] m-auto rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,200,31,0.22)_0%,rgba(37,87,219,0.16)_45%,transparent_70%)] blur-2xl pointer-events-none animate-pulse [animation-duration:3s]"
      />

      {/* 2. Thruster Engine Flame Glow (Actively pulsing warm energy) */}
      <div
        aria-hidden="true"
        className="absolute bottom-[18%] left-[16%] w-48 h-48 rounded-full bg-gradient-to-tr from-amber-400/60 via-yellow-300/50 to-transparent blur-xl animate-flame-pulse pointer-events-none z-0"
      />

      {/* 3. Rocket Propulsion Thrust Wave Rings (Expanding shockwaves from engine) */}
      <div
        aria-hidden="true"
        className="absolute bottom-[20%] left-[21%] pointer-events-none z-0"
      >
        <div className="w-16 h-16 rounded-full border-2 border-yellow-400/80 animate-thrust-ring-1 absolute inset-0 m-auto" />
        <div className="w-16 h-16 rounded-full border-2 border-yellow-400/80 animate-thrust-ring-2 absolute inset-0 m-auto" />
        <div className="w-16 h-16 rounded-full border-2 border-yellow-400/80 animate-thrust-ring-3 absolute inset-0 m-auto" />
      </div>

      {/* 4. Main Pixel Art Rocket Image (Crisp, solid opaque rocket, completely borderless) */}
      <div className="relative w-full aspect-[4/3] min-h-[320px] sm:min-h-[420px] lg:min-h-[460px] flex items-center justify-center transition-all duration-300 hover:scale-[1.02]">
        <Image
          src="/rocket-curving-achievements.png"
          alt="Ilustrasi pixel art roket melengkung ke atas menembus awan dengan topi wisuda, piala, dan medali"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 620px"
          className="object-contain select-none"
        />
      </div>
    </div>
  );
}

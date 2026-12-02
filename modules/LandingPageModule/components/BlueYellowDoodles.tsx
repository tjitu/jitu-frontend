"use client";

export function BlueYellowDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none inset-0 absolute overflow-hidden z-0"
    >
      {/* 1. Top-left Blue Loop Doodle (Exact User Crop Reference) */}
      <svg
        className="hidden sm:block absolute top-7 left-[2.5%] w-18 h-14 text-blue-500/80 drop-shadow-xs"
        viewBox="0 0 68 48"
        fill="none"
      >
        <path
          d="M6 34C18 18 24 8 14 6C4 4 8 22 24 24C40 26 48 12 62 10"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 2. Top-right Yellow Loop Swirl */}
      <svg
        className="hidden sm:block absolute top-7 right-[3%] w-20 h-16 text-yellow-400/85 drop-shadow-xs"
        viewBox="0 0 72 52"
        fill="none"
      >
        <path
          d="M8 38C22 34 38 18 30 8C22 -2 12 14 30 22C48 30 58 16 66 10"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 3. Middle-left Yellow Wave Loop (Beside Copy) */}
      <svg
        className="hidden md:block absolute top-[44%] left-[2%] w-16 h-12 text-yellow-400/80 drop-shadow-xs"
        viewBox="0 0 68 48"
        fill="none"
      >
        <path
          d="M6 26C16 12 24 14 26 22C28 30 20 32 18 24C16 14 32 16 44 26C54 34 60 26 64 18"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 4. Middle-right Blue Spring Curl (Beside Rocket) */}
      <svg
        className="hidden lg:block absolute top-[40%] right-[2.5%] w-14 h-16 text-blue-500/75 drop-shadow-xs"
        viewBox="0 0 60 68"
        fill="none"
      >
        <path
          d="M14 58C18 42 24 28 34 20C44 12 50 18 44 28C38 38 26 34 28 20C30 8 46 6 54 14"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 5. Bottom-left Yellow Underline Swoop (Underneath CTAs) */}
      <svg
        className="hidden sm:block absolute bottom-8 left-[5%] w-20 h-10 text-yellow-400/80 drop-shadow-xs"
        viewBox="0 0 80 36"
        fill="none"
      >
        <path
          d="M6 18C20 22 34 24 46 16C54 10 52 2 44 6C36 10 42 22 56 20C68 18 72 12 76 10"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 6. Bottom-right Blue Loop Accent */}
      <svg
        className="hidden md:block absolute bottom-10 right-[5%] w-16 h-12 text-blue-500/75 drop-shadow-xs"
        viewBox="0 0 70 50"
        fill="none"
      >
        <path
          d="M10 16C24 8 38 12 34 26C30 40 18 32 26 20C34 8 52 14 62 30"
          stroke="currentColor"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* 7. Center-top Subtle Blue Connector Loop */}
      <svg
        className="hidden xl:block absolute top-9 left-[48%] w-12 h-10 text-blue-400/70"
        viewBox="0 0 48 40"
        fill="none"
      >
        <path
          d="M6 26C14 14 20 10 16 6C12 2 8 12 18 16C28 20 34 14 42 10"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

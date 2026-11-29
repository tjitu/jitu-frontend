"use client";

import React, { useEffect, useState } from "react";
import {
  Home,
  ShoppingBag,
  NotebookPen,
  Flame,
  LogOut,
  User,
  Ticket,
  BookOpen,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { signOut, useSession } from "@/lib/auth-client";
import { BACKEND_URL } from "@/lib/api";
import { PixelCoin } from "@/components/ui/pixel-coin";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { isUserPremiumActive } from "@/lib/premium";
import { getStudentAvatarUrl } from "@/lib/avatar";
import BottomNav from "./BottomNav";

/**
 * DESIGN.md Section 6.3 — Student dashboard & app shell
 * - App header: "jitu." logo left; quota balance (mono chip) and avatar right.
 * - Phones: bottom tab bar (Beranda, Tryout, Coins, Akun), 56px tall.
 */
const navItems = [
  {
    title: "Beranda",
    path: "dashboard",
    icon: Home,
  },
  {
    title: "Tryout",
    path: "tryout",
    icon: NotebookPen,
  },
  {
    title: "Arsip Soal",
    path: "arsip-soal",
    icon: BookOpen,
  },
  {
    title: "Latihan",
    path: "latihan",
    icon: Flame,
  },
  {
    title: "Shop",
    path: "shop",
    icon: ShoppingBag,
  },
];

// Module-level cache: survives remounts so the coin chip never flashes empty,
// and we only revalidate when the cached value is stale.
let cachedBalance: number | null = null;
let balanceFetchedAt = 0;
const BALANCE_STALE_MS = 30_000;

const Navbar = () => {
  const path = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const sessionBalance = session?.user?.tokenBalance;
  const sessionPremium = isUserPremiumActive({
    isPremium: session?.user?.isPremium,
    premiumExpiresAt: session?.user?.premiumExpiresAt,
  });
  const [tokenBalance, setTokenBalance] = useState<number | null>(
    cachedBalance ?? (typeof sessionBalance === "number" ? sessionBalance : null),
  );
  const [isPremiumUser, setIsPremiumUser] = useState<boolean>(sessionPremium);

  useEffect(() => {
    setIsPremiumUser(sessionPremium);
  }, [sessionPremium]);

  useEffect(() => {
    if (!userId) return;
    if (Date.now() - balanceFetchedAt < BALANCE_STALE_MS) return;
    let mounted = true;
    balanceFetchedAt = Date.now();
    fetch(`${BACKEND_URL}/dashboard`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (typeof data?.tokenBalance === "number") {
          cachedBalance = data.tokenBalance;
          if (mounted) setTokenBalance(data.tokenBalance);
        }
        if (typeof data?.isPremium === "boolean" && mounted) {
          setIsPremiumUser(
            isUserPremiumActive({
              isPremium: data.isPremium,
              premiumExpiresAt: data.premiumExpiresAt,
            }),
          );
        }
      })
      .catch(() => {
        // Ignore network errors in header chip
        balanceFetchedAt = 0;
      });
    return () => {
      mounted = false;
    };
  }, [userId, path]);

  const hidden = ["/login", "/register", "/admin"];
  const isExamPage = path.includes("/exam/") || path.includes("/break/");

  if (hidden.includes(path) || isExamPage) {
    return null;
  }

  const bottomNavItems = [
    { title: "Beranda", path: "dashboard", icon: Home },
    { title: "Tryout", path: "tryout", icon: NotebookPen },
    { title: "Arsip Soal", path: "arsip-soal", icon: BookOpen },
    { title: "Latihan", path: "latihan", icon: Flame },
    { title: "Coin", path: "shop", icon: ShoppingBag },
    { title: "Akun", path: "profile", icon: User },
  ];

  const initial =
    session?.user?.name?.charAt(0)?.toUpperCase() || "S";
  const avatarUrl = session?.user
    ? getStudentAvatarUrl(session.user.image, session.user.id)
    : null;

  return (
    <>
      {/* Top App Header (DESIGN.md Section 5: 64px top bar, white, 1px bottom border, Active item gets blue-50 background and blue-700 text) */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Logo + Desktop Navigation */}
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              aria-label="Beranda Jitu"
              className="min-h-[44px] inline-flex items-center rounded-md focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              <Image
                src="/blue-jitu-logo.png"
                alt="Logo Jitu"
                width={48}
                height={32}
                priority
                className="h-8 w-auto object-contain"
              />
            </Link>

            <nav
              aria-label="Navigasi aplikasi"
              className="hidden md:flex items-center gap-1"
            >
              {navItems.map((item) => {
                const isActive =
                  path === `/${item.path}` || path.startsWith(`/${item.path}/`);
                return (
                  <Link
                    key={item.path}
                    href={`/${item.path}`}
                    className={`min-h-[40px] px-3.5 rounded-md inline-flex items-center gap-2 text-[14px] transition-colors duration-[120ms] ${
                      isActive
                        ? "text-blue-700 bg-blue-50 font-semibold"
                        : "text-text-body font-medium hover:bg-surface-muted hover:text-text"
                    }`}
                  >
                    <item.icon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Coins Balance (Accent Chip) + Profile Avatar + Logout */}
          <div className="flex items-center gap-2.5">
            {userId && <NotificationBell />}
            <Link
              href="/shop"
              className="h-8 px-3 rounded-full bg-yellow-100 text-yellow-700 text-[12px] font-semibold inline-flex items-center gap-1.5 hover:bg-yellow-300/60 transition-colors duration-[120ms]"
            >
              <PixelCoin size={15} />
              <span className="tabular-nums">
                {tokenBalance !== null ? `${tokenBalance} coin` : "Coin"}
              </span>
            </Link>

            <Link
              href="/profile"
              aria-label="Akun dan profil"
              className={`min-h-[40px] px-3 rounded-md border inline-flex items-center gap-2 transition-colors duration-[120ms] text-[13px] font-medium ${
                path.startsWith("/profile")
                  ? "border-primary bg-blue-50 text-blue-700 font-semibold"
                  : "border-border bg-surface text-text-body hover:bg-surface-muted hover:text-text"
              }`}
            >
              <span className="w-6 h-6 rounded-full border border-border inline-flex items-center justify-center text-[11px] font-semibold bg-surface-muted text-text overflow-hidden relative shrink-0">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={session?.user?.name || "Avatar"}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  initial
                )}
              </span>
              <span className="hidden sm:inline max-w-[110px] truncate">
                {session?.user?.name?.split(" ")[0] || "Akun"}
              </span>
              {isPremiumUser && (
                <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded border border-amber-300 bg-amber-50 text-amber-800 text-[10px] font-semibold leading-none">
                  Premium
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Keluar akun"
              onClick={async () => {
                await signOut({
                  fetchOptions: {
                    onSuccess: () => router.push("/login"),
                  },
                });
              }}
              className="hidden sm:inline-flex min-h-[40px] min-w-[40px] rounded-md items-center justify-center border border-border bg-surface text-text-muted hover:text-danger-text hover:border-danger/30 hover:bg-danger-soft transition-colors duration-[120ms] cursor-pointer"
              title="Keluar"
            >
              <LogOut className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (DESIGN.md Section 6.3: 56px tall) */}
      <BottomNav items={bottomNavItems} className="md:hidden" />
    </>
  );
};

export default Navbar;

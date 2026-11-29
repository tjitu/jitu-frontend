"use client";
import React from "react";
import { useSession } from '@/lib/auth-client';
import { useRegistrationGrowth } from '@/components/registration-growth/use-registration-growth';
import { SocialEngagementModal } from '@/components/registration-growth/social-engagement-modal';
import { RegistrationOutcomeModal } from '@/components/registration-growth/registration-outcome-modal';
import Image from "next/image";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  Clock,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { PixelCoin } from "@/components/ui/pixel-coin";
import { TryoutScheduleTimeline } from "@/components/ui/tryout-schedule-timeline";

interface RegisterModalProps {
  tryoutId: string;
  onGrowthChanged?: () => void;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (mode: "FREE" | "PREMIUM") => void;
  tryoutTitle: string;
  tokenCost?: number;
  scheduledStart?: string | Date | null;
  scheduledEnd?: string | Date | null;
  duration?: number | string | null;
  isLoading: boolean;
  error?: string;
}

export function RegisterModal({
  tryoutId,
  onGrowthChanged,
  isOpen,
  onClose,
  onConfirm,
  tryoutTitle,
  tokenCost = 0,
  scheduledStart,
  scheduledEnd,
  duration = 195,
  isLoading,
  error,
}: RegisterModalProps) {
  const { data: session } = useSession();
  const flow = useRegistrationGrowth({ tryoutId, userId: session?.user?.id, open: isOpen, cost: tokenCost ?? 0, onClose, onChanged: onGrowthChanged });
  const displayError = error || flow.error;
  const displayDuration =
    typeof duration === "number"
      ? `${duration} menit`
      : duration
      ? String(duration).includes("menit")
        ? duration
        : `${duration} menit`
      : "195 menit";

  const displayCost = tokenCost ?? 0;
  const methods = flow.state?.methods;
  const showPaid = displayCost > 0 && (methods ? methods.coin || methods.premium : true);
  const showFree = methods ? methods.free : true;
  const notOpen = Boolean(flow.state && !flow.state.exempt && !flow.state.isRegistered && flow.state.registrationClosed);
  const opensAt = flow.state?.registrationOpensAt ? new Date(flow.state.registrationOpensAt) : null;

  if (flow.state?.tryoutId === tryoutId && flow.stage === 'social') return <SocialEngagementModal flow={flow} open={isOpen} />;
  if (flow.state?.tryoutId === tryoutId && flow.stage === 'outcome') return <RegistrationOutcomeModal flow={flow} open={isOpen} />;

  return (
    <Dialog open={isOpen} onOpenChange={value => { if (!value) flow.close(); }}>
      <DialogContent className="sm:max-w-[440px] max-h-dvh overflow-y-auto p-6 rounded-2xl shadow-modal">
        {/* Ilustrasi icon pixelated tanpa border */}
        <div className="flex justify-center pt-2 pb-1">
          <Image
            src="/icons/kuota-ticket-pixel-128.png"
            alt="Tiket Tryout"
            width={76}
            height={76}
            className="object-contain rendering-pixelated select-none pointer-events-none drop-shadow-xs"
            style={{ imageRendering: "pixelated" }}
            priority
            unoptimized
          />
        </div>

        <DialogHeader className="space-y-1 text-center sm:text-center pb-1">
          <DialogTitle className="text-xl font-semibold tracking-tight text-text">
            Daftar tryout ini?
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {/* Card Ringkasan Informasi Tryout */}
          <div className="rounded-xl border border-border bg-surface-muted/60 p-4 space-y-3 transition-colors">
            {/* 1. Nama Tryout */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                Nama Tryout
              </span>
              <h4 className="font-bold text-blue-950 dark:text-blue-100 text-[15px] sm:text-base leading-snug">
                {tryoutTitle}
              </h4>
            </div>

            {/* 2. Waktu Mulai & Selesai */}
            {scheduledStart && (
              <div className="p-2.5 rounded-lg bg-surface border border-border/80">
                <TryoutScheduleTimeline
                  start={scheduledStart}
                  end={scheduledEnd}
                />
              </div>
            )}

            {/* 3. Waktu Pengerjaan, Biaya Pengerjaan, Biaya Pembahasan */}
            <div className="space-y-2 text-xs pt-1 border-t border-border/60">
              {/* Waktu pengerjaan */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-text-muted flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-text-muted shrink-0" />
                  <span>Waktu pengerjaan</span>
                </span>
                <span className="font-semibold text-text font-mono">
                  {displayDuration}
                </span>
              </div>

              {/* Biaya pengerjaan */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-text-muted flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Biaya pengerjaan</span>
                </span>
                <span className="font-semibold text-emerald-700 font-mono">
                  Gratis (Rp0)
                </span>
              </div>

              {/* Biaya pembahasan */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-text-muted flex items-center gap-2">
                  <PixelCoin size={13} className="shrink-0" />
                  <span>Biaya pembahasan</span>
                </span>
                <span className="font-semibold text-text font-mono flex items-center gap-1">
                  <span>{displayCost === 0 ? "Gratis (0 coin)" : `${displayCost} coin`}</span>
                </span>
              </div>
            </div>
          </div>

          {displayError && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-danger/30 bg-danger-soft text-danger-text text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 stroke-[1.75] text-danger mt-0.5 shrink-0" aria-hidden="true" />
              <span>{displayError}</span>
              {flow.error && <button type="button" className="underline" onClick={flow.reload}>Muat ulang</button>}
              {displayError.toLowerCase().includes("coin tidak cukup") && (
                <Link href="/shop" className="font-semibold underline">Buka Shop</Link>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="flex-col gap-2 pt-2 sm:flex-col sm:space-x-0">
          {notOpen && <p role="status" className="w-full rounded-lg bg-surface-muted p-3 text-center text-xs text-text-muted">
            {flow.state?.registrationPhase === 'ENDED' ? 'Pendaftaran sudah ditutup.' : 'Pendaftaran belum dibuka.'}
            {flow.state?.registrationPhase !== 'ENDED' && opensAt ? ` Dibuka ${opensAt.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })} WIB.` : ''}
          </p>}
          {showPaid && (
            <Button
              variant="primary"
              onClick={() => { flow.track('registration_method_selected', undefined, 'PAID'); onConfirm("PREMIUM"); }}
              disabled={isLoading || notOpen}
              className="w-full h-auto whitespace-normal text-xs px-5 py-3 font-semibold"
            >
              {isLoading ? "Mendaftarkan…" : (
                <span className="text-center leading-relaxed">
                  Daftar Premium (Akses Pembahasan + Skor IRT + Rank Nasional){' '}
                  <span className="inline-flex items-center gap-1 whitespace-nowrap align-middle">
                    {displayCost}
                    <PixelCoin size={14} aria-hidden="true" />
                    <span className="sr-only"> coin</span>
                  </span>
                </span>
              )}
            </Button>
          )}
          {showFree && <Button
            variant={showPaid ? "outline" : "primary"}
            onClick={() => flow.free(() => onConfirm("FREE"))}
            disabled={isLoading || flow.busy || notOpen || flow.stage === 'loading' || flow.stage === 'error'}
            className="w-full h-10 text-xs px-5 font-semibold"
          >
            {isLoading ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Mendaftarkan…</span>
              </span>
            ) : (
              displayCost > 0 ? "Daftar Gratis" : "Daftar tryout"
            )}
          </Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

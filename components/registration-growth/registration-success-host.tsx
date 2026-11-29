'use client';
import { useEffect, useState } from 'react';
import { CircleCheck } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { fetchGrowthState, trackGrowth } from '@/lib/growth/client';
import type { GrowthState } from '@/lib/growth/types';
import { CommunityInvitation, PrizeAnnouncement } from './registration-extras';

/**
 * Success modal for Coin and Premium registration. Mounted once in the main layout and opened by the
 * `jitu:registration-success` event. Reuses the same prize/community blocks as the pending modal and shows
 * no Instagram verification notice.
 */
export function RegistrationSuccessHost() {
  const [state, setState] = useState<GrowthState | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const handler = (event: Event) => {
      const tryoutId = (event as CustomEvent<{ tryoutId?: string }>).detail?.tryoutId;
      if (!tryoutId) return;
      void fetchGrowthState(tryoutId).then(next => { setState(next); setOpen(true); }).catch(() => {});
    };
    window.addEventListener('jitu:registration-success', handler);
    return () => window.removeEventListener('jitu:registration-success', handler);
  }, []);
  if (!state) return null;
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="sm:max-w-md max-h-dvh overflow-y-auto gap-4 p-5 sm:p-6">
      <DialogHeader className="rounded-lg bg-success-soft p-3 pr-10">
        <DialogTitle className="flex items-center gap-2 text-success-text">
          <CircleCheck className="size-5 shrink-0" aria-hidden="true" /><span>Pendaftaran Berhasil!</span>
        </DialogTitle>
        <DialogDescription className="text-success-text">Kamu resmi terdaftar sebagai peserta {state.tryoutName}.</DialogDescription>
      </DialogHeader>
      <PrizeAnnouncement config={state.config} />
      <CommunityInvitation config={state.config} onClick={() => trackGrowth(state.tryoutId, crypto.randomUUID(), 'community_invitation_clicked')} />
      <Button type="button" variant="outline" className="w-full" onClick={() => setOpen(false)}>Kembali ke Tryout</Button>
    </DialogContent>
  </Dialog>;
}

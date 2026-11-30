'use client';
import { useEffect } from 'react';
import { CircleCheck, Clock3 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { useRegistrationGrowth } from './use-registration-growth';
import { CommunityInvitation, PrizeAnnouncement } from './registration-extras';
import { RegistrationConfetti } from './registration-confetti';
import styles from './registration-growth.module.css';

export function RegistrationOutcomeModal({ flow, open }: { flow: ReturnType<typeof useRegistrationGrowth>; open: boolean }) {
  const state = flow.state!;
  const pending = state.verification?.status === 'PENDING_VERIFICATION';
  const rejected = state.verification?.status === 'REJECTED';
  const approved = state.verification?.status === 'APPROVED' || (!state.verification && state.isRegistered);
  const config = state.config;
  const track = flow.track;
  const communityShown = config.community.enabled && Boolean(config.community.url);
  useEffect(() => { if (open && !rejected && communityShown) track('community_invitation_viewed'); }, [open, rejected, communityShown]);
  return <Dialog open={open} onOpenChange={value => { if (!value) flow.close(); }}>
    <RegistrationConfetti active={open && flow.celebrate && !rejected} />
    <DialogContent className={`${styles.outcome} sm:max-w-lg max-h-dvh overflow-y-auto gap-6 p-6 sm:p-8`}>
      <DialogHeader className={`gap-3 ${approved ? 'rounded-lg bg-success-soft p-4 pr-10' : ''}`}><DialogTitle className={`flex items-center gap-3 ${approved ? 'text-success-text' : ''}`}>
        {approved && <CircleCheck className="size-5 shrink-0" aria-hidden="true" />}
        {pending && <Clock3 className="size-5 shrink-0 text-primary" aria-hidden="true" />}
        <span>{pending ? 'Menunggu Verifikasi' : rejected ? 'Pendaftaran Belum Disetujui' : 'Pendaftaran Berhasil!'}</span>
      </DialogTitle>
        <DialogDescription className={approved ? 'text-success-text' : undefined}>
          {pending ? `Pendaftaranmu untuk ${state.tryoutName} telah diterima.` : approved ? `Kamu resmi terdaftar sebagai peserta ${state.tryoutName}.` : state.tryoutName}
        </DialogDescription>
      </DialogHeader>
      {pending && config.items.repost?.enabled && config.items.repost.required && <p className="rounded-lg bg-surface-muted p-4 text-sm leading-relaxed text-text-muted">Pastikan like dan repost Feeds dapat diperiksa oleh admin.</p>}
      {rejected ? <>
        <ul className="list-disc space-y-1 pl-4 text-sm text-text-body">{state.verification?.rejectionReasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
        <Button type="button" variant="primary" className="w-full" disabled={state.registrationClosed} onClick={flow.resubmit}>Ajukan Ulang</Button>
        {state.registrationClosed && <p className="text-xs text-text-muted">Pendaftaran sudah ditutup.</p>}
      </> : <>
        <PrizeAnnouncement config={config} />
        <CommunityInvitation config={config} onClick={() => track('community_invitation_clicked')} />
      </>}
      <Button type="button" variant="outline" className="min-h-12 w-full" onClick={flow.close}>Kembali ke Tryout</Button>
    </DialogContent>
  </Dialog>;
}

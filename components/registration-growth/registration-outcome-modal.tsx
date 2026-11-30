'use client';
import { useEffect } from 'react';
import { CircleCheck, Clock3 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { useRegistrationGrowth } from './use-registration-growth';
import { CommunityInvitation, PrizeAnnouncement } from './registration-extras';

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
    <DialogContent className="sm:max-w-md max-h-dvh overflow-y-auto gap-4 p-5 sm:p-6">
      <DialogHeader className={approved ? 'rounded-lg bg-success-soft p-3 pr-10' : undefined}><DialogTitle className={`flex items-center gap-2 ${approved ? 'text-success-text' : ''}`}>
        {approved && <CircleCheck className="size-5 shrink-0" aria-hidden="true" />}
        {pending && <Clock3 className="size-5 shrink-0 text-primary" aria-hidden="true" />}
        <span>{pending ? 'Menunggu Verifikasi' : rejected ? 'Pendaftaran Belum Disetujui' : 'Pendaftaran Berhasil!'}</span>
      </DialogTitle>
        <DialogDescription className={approved ? 'text-success-text' : undefined}>
          {pending ? `Pendaftaranmu untuk ${state.tryoutName} telah diterima.` : approved ? `Kamu resmi terdaftar sebagai peserta ${state.tryoutName}.` : state.tryoutName}
        </DialogDescription>
      </DialogHeader>
      {pending && config.items.repost?.enabled && config.items.repost.required && <p className="text-xs text-text-muted">Pastikan like dan repost campaign dapat diperiksa oleh admin.</p>}
      {rejected ? <>
        <ul className="list-disc space-y-1 pl-4 text-sm text-text-body">{state.verification?.rejectionReasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
        <Button type="button" variant="primary" className="w-full" disabled={state.registrationClosed} onClick={flow.resubmit}>Ajukan Ulang</Button>
        {state.registrationClosed && <p className="text-xs text-text-muted">Pendaftaran sudah ditutup.</p>}
      </> : <>
        <PrizeAnnouncement config={config} />
        <CommunityInvitation config={config} onClick={() => track('community_invitation_clicked')} />
      </>}
      <Button type="button" variant="outline" className="w-full" onClick={flow.close}>Kembali ke Tryout</Button>
    </DialogContent>
  </Dialog>;
}

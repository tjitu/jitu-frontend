'use client';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { useRegistrationGrowth } from './use-registration-growth';

export function ParticipantDetailsModal({ flow, open }: { flow: ReturnType<typeof useRegistrationGrowth>; open: boolean }) {
  const details = flow.participantDetails;
  return <Dialog open={open} onOpenChange={value => { if (!value) flow.close(); }}>
    <DialogContent className="sm:max-w-md max-h-dvh overflow-y-auto gap-4 p-5 sm:p-6">
      <DialogHeader><DialogTitle>Data Diri Peserta</DialogTitle><DialogDescription>Lengkapi data diri sebelum mendaftar tryout.</DialogDescription></DialogHeader>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); flow.continueToRequirements(); }}>
        <div className="space-y-1.5"><label htmlFor="growth-phone" className="text-sm font-medium text-text">Nomor WhatsApp</label>
          <input id="growth-phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={40} placeholder="08xxxxxxxxxx"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text" value={details.phoneNumber}
            onChange={event => flow.setParticipantDetails(value => ({ ...value, phoneNumber: event.target.value }))} />
          <p className="text-xs text-text-muted">Pastikan nomor HP sama seperti di bio.</p></div>
        <div className="space-y-1.5"><label htmlFor="growth-email" className="text-sm font-medium text-text">Email</label>
          <input id="growth-email" type="email" autoComplete="email" required maxLength={254}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text" value={details.email}
            onChange={event => flow.setParticipantDetails(value => ({ ...value, email: event.target.value }))} /></div>
        <div className="space-y-1.5"><label htmlFor="growth-school" className="text-sm font-medium text-text">Sekolah</label>
          <input id="growth-school" type="text" autoComplete="organization" required minLength={2} maxLength={150} placeholder="Nama sekolah"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text" value={details.school}
            onChange={event => flow.setParticipantDetails(value => ({ ...value, school: event.target.value }))} /></div>
        <Button type="submit" variant="primary" className="w-full" disabled={!flow.participantReady || flow.state?.registrationClosed}>Lanjut ke Persyaratan</Button>
        {flow.state?.registrationClosed && <p role="alert" className="text-sm text-danger-text">Masa pendaftaran tryout sudah berakhir.</p>}
      </form>
    </DialogContent>
  </Dialog>;
}

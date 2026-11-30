'use client';
import { ExternalLink, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { SocialItem } from '@/lib/growth/types';
import type { useRegistrationGrowth } from './use-registration-growth';
import styles from './registration-growth.module.css';

export function SocialEngagementModal({ flow, open }: { flow: ReturnType<typeof useRegistrationGrowth>; open: boolean }) {
  const config = flow.state!.config;
  const labels: Record<SocialItem, string> = { follow: 'Follow Instagram @jituptn', likeTag: 'Like & tag 3 teman di postingan tryout',
    repost: 'Like dan repost Feeds' };
  const link = (key: SocialItem) => (key === 'follow' ? config.profileUrl : config.campaignUrl);
  return <Dialog open={open} onOpenChange={value => { if (!value) flow.close(); }}>
    <DialogContent className="sm:max-w-lg max-h-dvh overflow-y-auto gap-6 p-6 sm:p-8">
      <DialogHeader className="gap-3"><DialogTitle>Daftar Tryout Gratis</DialogTitle><DialogDescription>Lengkapi persyaratan berikut.</DialogDescription></DialogHeader>
      <form className="space-y-6" onSubmit={event => { event.preventDefault(); if (flow.ready) void flow.submit(); }}>
        {flow.state?.verification?.status === 'REJECTED' && <ul className="list-disc space-y-1 pl-4 text-xs text-danger-text">{flow.state.verification.rejectionReasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
        <fieldset className="space-y-3" disabled={flow.busy}>
          <legend className="mb-3 text-sm font-medium text-text-muted">Ceklis jika sudah</legend>
          {(Object.keys(labels) as SocialItem[]).filter(key => config.items[key]?.enabled).map(key => <div className="flex items-center gap-3 rounded-lg border border-border px-3 py-2" key={key}>
            <input id={`growth-${key}`} type="checkbox" className="size-4 shrink-0 accent-primary" checked={flow.checks[key]} required={config.items[key]?.required}
              onChange={event => flow.setChecks(value => ({ ...value, [key]: event.target.checked }))} />
            <label htmlFor={`growth-${key}`} className="flex min-h-11 flex-1 cursor-pointer items-center text-sm leading-relaxed text-text">{labels[key]}{!config.items[key]?.required && <span className="ml-1 text-xs text-text-muted"> (opsional)</span>}</label>
            <a href={link(key)} target="_blank" rel="noopener noreferrer" className="flex size-11 shrink-0 items-center justify-center rounded-md text-primary hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-primary"
              aria-label={`Buka Instagram: ${labels[key]}`} onClick={() => flow.track('social_engagement_link_clicked', key)}><ExternalLink className="size-4" /></a>
          </div>)}
        </fieldset>
        <div className="space-y-3">
          <label htmlFor="growth-instagram" className="text-sm font-medium text-text">Username Instagram</label>
          <div className={`${styles.usernameField} flex items-center rounded-lg border border-border bg-surface`}>
            <span className="pl-3 text-text-muted" aria-hidden="true">@</span>
            <input id="growth-instagram" className={`${styles.usernameInput} min-w-0 flex-1 rounded-lg bg-transparent px-2 py-2.5 text-sm`} placeholder="usernamekamu"
              autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={32} required disabled={flow.busy}
              value={flow.username} onChange={event => flow.setUsername(event.target.value.replace(/^@/, '').toLowerCase())}
              aria-describedby="growth-instagram-help" />
          </div>
          <p id="growth-instagram-help" className="text-xs text-text-muted">Gunakan akun Instagram yang sama.</p>
        </div>
        {config.manualVerification && <p className="text-sm leading-relaxed text-text-muted">Pendaftaranmu akan diverifikasi terlebih dahulu.</p>}
        {flow.state?.registrationClosed && <p role="alert" className="text-sm text-danger-text">Pendaftaran belum dibuka atau sudah ditutup.</p>}
        {flow.error && <div role="alert" className="text-sm text-danger-text">{flow.error} <button type="button" className="underline" onClick={flow.reload}>Muat ulang</button></div>}
        <Button type="submit" variant="primary" className="min-h-12 w-full" disabled={!flow.ready || flow.busy}>
          {flow.busy ? <><Loader2 className="mr-2 size-4 animate-spin" />Mendaftarkan...</> : 'Daftar Gratis'}
        </Button>
      </form>
    </DialogContent>
  </Dialog>;
}

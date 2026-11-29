'use client';
import { useEffect, useRef, useState } from 'react';
import { CircleCheck, Clock3, Loader2, Trophy, TriangleAlert } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  PROVIDER_LABEL, STATUS_LABEL, formatJakartaDate, formatRupiah, normalizeEwalletNumber, submitPrizeClaim, trackLifecycle,
  validEwalletNumber, validHolderName, type EwalletProvider, type PrizeClaimState,
} from '@/lib/api/prize';
import { EwalletLogo } from './ewallet-logo';

const PROVIDERS: EwalletProvider[] = ['GOPAY', 'OVO', 'DANA'];

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex items-start justify-between gap-3 py-1.5 text-sm"><dt className="text-text-muted">{label}</dt><dd className="text-right font-semibold text-text">{value}</dd></div>;
}

/** Prize claim modal: select e-wallet, enter details, confirm. The amount is shown from server data only. */
function PrizeClaimModal({ tryoutId, prize, open, onClose, onClaimed }: {
  tryoutId: string; prize: PrizeClaimState; open: boolean; onClose: () => void; onClaimed: (next: PrizeClaimState) => void;
}) {
  const [provider, setProvider] = useState<EwalletProvider | null>(null);
  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<PrizeClaimState | null>(null);
  const requestKey = useRef('');
  useEffect(() => {
    if (!open) return;
    requestKey.current = crypto.randomUUID(); setError(''); setDone(null); setBusy(false);
    setProvider(null); setNumber(''); setHolder('');
    trackLifecycle(tryoutId, 'prize_claim_started');
  }, [open, tryoutId]);
  const ready = Boolean(provider) && validEwalletNumber(number) && validHolderName(holder);
  async function confirm() {
    if (!ready || !provider || busy) return;
    setBusy(true); setError('');
    try {
      const next = await submitPrizeClaim(tryoutId, { provider, accountNumber: normalizeEwalletNumber(number),
        accountHolderName: holder.trim().replace(/\s+/g, ' '), requestKey: requestKey.current, version: prize.version });
      setDone(next); onClaimed(next);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Klaim hadiah gagal. Coba lagi.'); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={value => { if (!value && !busy) onClose(); }}>
    <DialogContent className="sm:max-w-md max-h-dvh overflow-y-auto gap-4 p-5 sm:p-6">
      {done ? <>
        <DialogHeader className="rounded-lg bg-success-soft p-3 pr-10">
          <DialogTitle className="flex items-center gap-2 text-success-text"><CircleCheck className="size-5 shrink-0" aria-hidden="true" />Klaim Hadiah Berhasil!</DialogTitle>
          <DialogDescription className="text-success-text">Hadiahmu akan ditransfer maksimal 15 hari kerja.</DialogDescription>
        </DialogHeader>
        <dl className="divide-y divide-border">
          <Row label="Nominal hadiah" value={formatRupiah(done.amount)} />
          <Row label="E-wallet" value={done.provider ? PROVIDER_LABEL[done.provider] : '-'} />
          <Row label="Nomor e-wallet" value={done.accountNumber ?? '-'} />
          <Row label="Nama pemilik akun" value={done.accountHolderName ?? '-'} />
          <Row label="Status hadiah" value="Menunggu Transfer" />
        </dl>
        <Button type="button" variant="primary" className="w-full" onClick={onClose}>Kembali ke Ranking</Button>
      </> : <>
        <DialogHeader><DialogTitle>Klaim Hadiah</DialogTitle><DialogDescription>Pilih e-wallet untuk menerima hadiahmu.</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={event => { event.preventDefault(); void confirm(); }}>
          <div role="radiogroup" aria-label="E-Wallet" className="grid grid-cols-3 gap-2">
            {PROVIDERS.map(item => <button key={item} type="button" role="radio" aria-checked={provider === item} disabled={busy}
              onClick={() => setProvider(item)}
              className={`flex h-16 items-center justify-center rounded-lg border bg-surface transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${provider === item ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-primary/50'}`}>
              <EwalletLogo provider={item} />
            </button>)}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prize-number" className="text-sm font-medium text-text">Nomor E-Wallet</label>
            <input id="prize-number" type="tel" inputMode="tel" autoComplete="off" placeholder="08xxxxxxxxxx" maxLength={20} required disabled={busy}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text" value={number} onChange={event => setNumber(event.target.value)}
              aria-invalid={number.length > 0 && !validEwalletNumber(number)} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prize-holder" className="text-sm font-medium text-text">Nama Pemilik Akun</label>
            <input id="prize-holder" type="text" autoComplete="off" placeholder="Nama sesuai akun e-wallet" maxLength={100} required disabled={busy}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text" value={holder} onChange={event => setHolder(event.target.value)}
              aria-invalid={holder.length > 0 && !validHolderName(holder)} />
          </div>
          {ready && provider && <dl className="divide-y divide-border rounded-lg bg-surface-muted/60 px-3" aria-label="Ringkasan klaim">
            <Row label="E-wallet" value={PROVIDER_LABEL[provider]} />
            <Row label="Nomor e-wallet" value={normalizeEwalletNumber(number)} />
            <Row label="Nama pemilik akun" value={holder.trim().replace(/\s+/g, ' ')} />
            <Row label="Nominal hadiah" value={formatRupiah(prize.amount)} />
          </dl>}
          <p className="text-xs text-text-muted">Pastikan data e-wallet sudah benar.</p>
          {error && <p role="alert" className="text-sm text-danger-text">{error}</p>}
          <Button type="submit" variant="primary" className="w-full" disabled={!ready || busy}>
            {busy ? <><Loader2 className="mr-2 size-4 animate-spin" />Memproses...</> : 'Konfirmasi Hadiah'}
          </Button>
        </form>
      </>}
    </DialogContent>
  </Dialog>;
}

/** Prize status card shown on the existing ranking page. Renders nothing for non-winners. */
export function PrizeClaimSection({ tryoutId, prize, onChanged }: { tryoutId: string; prize: PrizeClaimState | null; onChanged: (next: PrizeClaimState) => void }) {
  const [open, setOpen] = useState(false);
  if (!prize?.eligible || !prize.status) return null;
  const status = prize.status;
  const canClaim = status === 'UNCLAIMED' || (status === 'TRANSFER_FAILED' && prize.correctionRequested);
  const tone = status === 'TRANSFERRED' ? 'border-success/30 bg-success-soft' : status === 'TRANSFER_FAILED' ? 'border-danger/30 bg-danger-soft' : 'border-yellow-300 bg-yellow-50 dark:bg-yellow-950/20';
  return <section aria-live="polite" className={`space-y-3 rounded-xl border p-4 sm:p-5 ${tone}`}>
    <div className="flex items-start gap-3">
      {status === 'TRANSFERRED' ? <CircleCheck className="mt-0.5 size-6 shrink-0 text-success-text" aria-hidden="true" />
        : status === 'TRANSFER_FAILED' ? <TriangleAlert className="mt-0.5 size-6 shrink-0 text-danger-text" aria-hidden="true" />
        : status === 'PENDING_TRANSFER' ? <Clock3 className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
        : <Trophy className="mt-0.5 size-6 shrink-0 text-yellow-600" aria-hidden="true" />}
      <div className="space-y-1">
        <h2 className="text-base font-bold text-text">{status === 'UNCLAIMED' ? `Selamat, Kamu Masuk ${prize.winnerCount} Besar!` : STATUS_LABEL[status]}</h2>
        {status === 'UNCLAIMED' && <p className="text-sm text-text-body">Klaim hadiah saldo e-wallet kamu sekarang.</p>}
        {status === 'PENDING_TRANSFER' && <><p className="text-sm text-text-body">Hadiahmu akan ditransfer maksimal 15 hari kerja.</p>
          <p className="text-xs text-text-muted">Batas transfer: {formatJakartaDate(prize.transferDeadline)}</p></>}
        {status === 'TRANSFERRED' && <p className="text-sm text-text-body">Hadiah telah ditransfer.</p>}
        {status === 'TRANSFER_FAILED' && <><p className="text-sm text-text-body">Terdapat kendala dalam transfer hadiahmu.{prize.correctionRequested ? ' Perbarui data e-wallet kamu.' : ' Tim JITU akan menghubungimu bila perlu data tambahan.'}</p>
          {prize.failureReason && <p className="text-xs text-text-muted">{prize.failureReason}</p>}</>}
      </div>
    </div>
    <dl className="divide-y divide-border/60">
      <Row label="Peringkat akhir" value={`#${prize.rank}`} />
      <Row label="Nominal hadiah" value={formatRupiah(prize.amount)} />
      <Row label="Status" value={STATUS_LABEL[status]} />
      {prize.provider && status !== 'UNCLAIMED' && <Row label="E-wallet" value={<span className="inline-flex items-center gap-2"><EwalletLogo provider={prize.provider} size={18} />{prize.accountNumber}</span>} />}
      {status === 'TRANSFERRED' && <>
        <Row label="Nominal ditransfer" value={formatRupiah(prize.transferredAmount ?? prize.amount)} />
        <Row label="Tanggal transfer" value={formatJakartaDate(prize.transferredAt)} /></>}
    </dl>
    {canClaim && <Button type="button" variant="primary" className="w-full sm:w-auto" disabled={!prize.claimOpen} onClick={() => setOpen(true)}>
      {status === 'TRANSFER_FAILED' ? 'Perbarui Data E-Wallet' : 'Klaim Hadiah'}</Button>}
    {canClaim && !prize.claimOpen && <p className="text-xs text-text-muted">Klaim hadiah belum dibuka.</p>}
    <PrizeClaimModal tryoutId={tryoutId} prize={prize} open={open} onClose={() => setOpen(false)} onClaimed={onChanged} />
  </section>;
}

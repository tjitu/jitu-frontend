import { BACKEND_URL } from '@/lib/api';

export type PrizeStatus = 'UNCLAIMED' | 'PENDING_TRANSFER' | 'TRANSFERRED' | 'TRANSFER_FAILED';
export type EwalletProvider = 'GOPAY' | 'OVO' | 'DANA';

export interface PrizeClaimState {
  eligible: boolean;
  prizeEnabled?: boolean;
  winnerCount: number;
  claimId?: string;
  rank?: number;
  amount?: number;
  status?: PrizeStatus;
  provider?: EwalletProvider | null;
  /** Masked by the server: the full number is never returned after submission. */
  accountNumber?: string | null;
  accountHolderName?: string | null;
  claimedAt?: string | null;
  transferDeadline?: string | null;
  overdue?: boolean;
  transferredAt?: string | null;
  transferredAmount?: number | null;
  failureReason?: string | null;
  correctionRequested?: boolean;
  version?: number;
  claimOpen?: boolean;
  prizeType?: string;
}

export interface ResultsState {
  lifecycle: { resultsAvailable: boolean; resultReleaseAt: string | null; fullyFree: boolean;
    prize: { enabled: boolean; winnerCount: number; type: string } };
  registrationMethod: 'FREE' | 'COIN' | 'PREMIUM' | null;
  discussionAccess: boolean;
  me: { rank: number; score: number; total: number } | null;
  prize: PrizeClaimState | null;
}

async function parse<T>(res: Response, fallback: string): Promise<T> {
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof payload?.message === 'string' ? payload.message : fallback);
  return payload as T;
}

export async function getResultsState(tryoutId: string): Promise<ResultsState> {
  const res = await fetch(`${BACKEND_URL}/tryout/${encodeURIComponent(tryoutId)}/results-state`, { credentials: 'include', cache: 'no-store' });
  return parse<ResultsState>(res, 'Status hadiah belum dapat dimuat.');
}

export async function submitPrizeClaim(tryoutId: string, input: { provider: EwalletProvider; accountNumber: string;
  accountHolderName: string; requestKey: string; version?: number }): Promise<PrizeClaimState> {
  const res = await fetch(`${BACKEND_URL}/tryout/${encodeURIComponent(tryoutId)}/prize/claim`, {
    method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  return parse<PrizeClaimState>(res, 'Klaim hadiah gagal. Coba lagi.');
}

export function trackLifecycle(tryoutId: string, event: 'results_viewed' | 'discussion_opened' | 'prize_claim_started') {
  void fetch(`${BACKEND_URL}/tryout/${encodeURIComponent(tryoutId)}/lifecycle/events`, {
    method: 'POST', credentials: 'include', keepalive: true, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, eventId: crypto.randomUUID(), sessionId: crypto.randomUUID() }) }).catch(() => {});
}

export const formatRupiah = (amount: number | null | undefined) =>
  `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(amount ?? 0))}`;

export const formatJakartaDate = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }) : '-';

/** Mirrors server normalization: 08xxxxxxxxxx, accepting +62 / 62 prefixes and separators. */
export function normalizeEwalletNumber(value: string) {
  let digits = value.trim().replace(/[\s().-]/g, '');
  if (digits.startsWith('+62')) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith('62')) digits = `0${digits.slice(2)}`;
  return digits;
}
export const validEwalletNumber = (value: string) => /^08\d{8,12}$/.test(normalizeEwalletNumber(value));
export const validHolderName = (value: string) => /^[\p{L}][\p{L} .,'-]{1,99}$/u.test(value.trim().replace(/\s+/g, ' '));

export const PROVIDER_LABEL: Record<EwalletProvider, string> = { GOPAY: 'GoPay', OVO: 'OVO', DANA: 'DANA' };
export const STATUS_LABEL: Record<PrizeStatus, string> = {
  UNCLAIMED: 'Belum Diklaim', PENDING_TRANSFER: 'Menunggu Transfer', TRANSFERRED: 'Hadiah Telah Ditransfer', TRANSFER_FAILED: 'Transfer Bermasalah',
};

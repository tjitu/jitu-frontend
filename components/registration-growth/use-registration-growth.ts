'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BACKEND_URL } from '@/lib/api';
import { fetchGrowthState, notifyGrowthChanged, trackGrowth } from '@/lib/growth/client';
import { normalizeInstagram, validInstagram, type GrowthState, type SocialItem } from '@/lib/growth/types';

type Stage = 'loading' | 'legacy' | 'social' | 'outcome' | 'error';
const emptyChecks: Record<SocialItem, boolean> = { follow: false, likeTag: false, repost: false };

/** Free Registration flow: Instagram checklist + username, then manual verification. */
export function useRegistrationGrowth({ tryoutId, userId, open, cost, onClose, onChanged }: {
  tryoutId: string; userId: string | undefined; open: boolean; cost: number; onClose: () => void; onChanged?: () => void;
}) {
  const [state, setState] = useState<GrowthState | null>(null), [stage, setStage] = useState<Stage>('loading');
  const [username, setUsername] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [checks, setChecks] = useState<Record<SocialItem, boolean>>(emptyChecks);
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [retry, setRetry] = useState(0);
  const busyRef = useRef(false), changed = useRef(false), requestKey = useRef(''), sessionId = useRef('');
  const clicked = useRef(false);
  const callbacks = useRef({ onClose, onChanged }); callbacks.current = { onClose, onChanged };
  const storageKey = userId ? `jitu:growth:${userId}:${tryoutId}` : null;

  useEffect(() => {
    if (!open || !tryoutId) return;
    const controller = new AbortController();
    setStage('loading'); setError(''); setCelebrate(false); changed.current = false; clicked.current = false;
    requestKey.current = crypto.randomUUID(); sessionId.current = crypto.randomUUID();
    fetchGrowthState(tryoutId, controller.signal).then(value => {
      if (controller.signal.aborted) return;
      setState(value);
      setUsername(value.verification?.instagramUsername ?? '');
      setChecks({
        follow: Boolean(value.verification?.submittedChecklist.follow),
        likeTag: Boolean(value.verification?.submittedChecklist.likeTag),
        repost: Boolean(value.verification?.submittedChecklist.repost),
      });
      // Preserve checklist and username when the user switches browser tabs or reloads.
      if (storageKey && (!value.verification || value.verification.status === 'REJECTED')) {
        try {
          const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null') as { username?: string; checks?: Partial<Record<SocialItem, boolean>> } | null;
          if (saved) {
            setUsername(saved.username ?? '');
            setChecks({ follow: Boolean(saved.checks?.follow), likeTag: Boolean(saved.checks?.likeTag), repost: Boolean(saved.checks?.repost) });
          }
        } catch { /* Form still works when browser storage is unavailable. */ }
      }
      if (!value.exempt && cost <= 0) { trackGrowth(tryoutId, sessionId.current, 'registration_button_clicked'); clicked.current = true; }
      if (value.exempt) setStage('legacy');
      else if (value.verification?.status === 'REJECTED') setStage('social');
      else if (value.verification) setStage('outcome');
      else setStage(cost <= 0 && !value.isRegistered ? 'social' : 'legacy');
    }).catch(cause => { if (!controller.signal.aborted) { setError(cause instanceof Error ? cause.message : 'Pendaftaran belum dapat dimuat.'); setStage('error'); } });
    return () => controller.abort();
  }, [open, tryoutId, storageKey, cost, retry]);

  useEffect(() => {
    if (!open || stage !== 'social') return;
    trackGrowth(tryoutId, sessionId.current, 'social_engagement_modal_viewed');
    const leave = () => trackGrowth(tryoutId, sessionId.current, 'social_engagement_modal_abandoned');
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, [open, stage, tryoutId]);

  useEffect(() => {
    if (open && stage === 'social' && storageKey) {
      try { sessionStorage.setItem(storageKey, JSON.stringify({ username, checks })); } catch { /* Optional browser storage. */ }
    }
  }, [open, stage, storageKey, username, checks]);

  useEffect(() => {
    if (!open || state?.verification?.status !== 'PENDING_VERIFICATION') return;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void fetchGrowthState(tryoutId).then(value => {
        setState(value);
        if (value.verification?.status !== 'PENDING_VERIFICATION') {
          changed.current = true;
          if (value.verification?.status === 'APPROVED') toast.success('Pendaftaran Disetujui');
          if (value.verification?.status === 'REJECTED') toast.error('Pendaftaran Belum Disetujui');
        }
      }).catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
  }, [open, state?.verification?.status, tryoutId]);

  const close = useCallback(() => {
    if (busyRef.current) return;
    if (stage === 'social') trackGrowth(tryoutId, sessionId.current, 'social_engagement_modal_abandoned');
    callbacks.current.onClose();
    if (changed.current) { notifyGrowthChanged(); callbacks.current.onChanged?.(); }
  }, [stage, tryoutId]);

  async function submit() {
    if (!state || busyRef.current) return;
    busyRef.current = true; setBusy(true); setError('');
    try {
      const response = await fetch(`${BACKEND_URL}/tryout/${encodeURIComponent(tryoutId)}/register`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'FREE', expectedSolutionPrice: state.solutionPrice ?? cost, growth: {
          instagramUsername: normalizeInstagram(username), checklist: checks, configVersion: state.configVersion,
          version: state.verification?.version, requestKey: requestKey.current, sessionId: sessionId.current,
        } }),
      });
      const result = await response.json() as GrowthState & { message?: string };
      if (!response.ok) throw new Error(result.message || 'Pendaftaran gagal. Coba lagi.');
      setState(result); setStage('outcome'); changed.current = true;
      setCelebrate(result.verification?.status === 'PENDING_VERIFICATION' || result.verification?.status === 'APPROVED' || result.isRegistered);
      if (storageKey) try { sessionStorage.removeItem(storageKey); } catch { /* Optional browser storage. */ }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pendaftaran gagal. Coba lagi.'); }
    finally { busyRef.current = false; setBusy(false); }
  }

  const ready = Boolean(state && !state.registrationClosed && (['follow', 'likeTag', 'repost'] as SocialItem[]).every(key =>
    !state.config.items[key]?.enabled || !state.config.items[key]?.required || checks[key]) && validInstagram(username));

  function free(legacy: () => void) {
    if (!state) return;
    if (state.exempt || (state.isRegistered && !state.verification)) { legacy(); return; }
    if (!clicked.current) { trackGrowth(tryoutId, sessionId.current, 'registration_button_clicked'); clicked.current = true; }
    trackGrowth(tryoutId, sessionId.current, 'registration_method_selected', undefined, 'FREE');
    setStage('social');
  }

  return { state, stage, username, setUsername, checks, setChecks, error, busy, ready, celebrate, submit, close, free,
    reload: () => setRetry(value => value + 1),
    resubmit: () => { requestKey.current = crypto.randomUUID(); setError(''); setStage('social'); },
    track: (event: string, link?: string, method?: 'FREE' | 'COIN' | 'PREMIUM' | 'PAID') => trackGrowth(tryoutId, sessionId.current, event, link, method) };
}

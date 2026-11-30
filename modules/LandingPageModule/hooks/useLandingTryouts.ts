'use client';

import { useEffect, useState } from 'react';
import { getLandingTryouts } from '@/lib/api/landing-tryouts';
import type { TryoutSlotItem } from '@/components/ui/tryout-slot';
import { toLandingTryoutSlots } from '../utils/tryout-slots';

export function useLandingTryouts() {
  const [slots, setSlots] = useState<TryoutSlotItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let controller: AbortController | null = null;
    const refresh = async () => {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      try {
        const tryouts = await getLandingTryouts(request.signal);
        if (request.signal.aborted) return;
        setSlots(toLandingTryoutSlots(tryouts));
        setStatus('ready');
      } catch {
        if (!request.signal.aborted) setStatus('error');
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    return () => {
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return { slots, status };
}

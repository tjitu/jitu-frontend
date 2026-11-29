import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { getUserStats, invalidateDashboardCache } from '@/lib/api/DashboardApi';
import { invalidateTryoutCatalogCache } from '../../TryoutModule';

export function useTryoutUnlock(tryoutId: string, cost: number, onUnlocked: () => void) {
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlockError, setUnlockError] = useState('');
  const [userBalance, setUserBalance] = useState(0);
  useEffect(() => {
    let active = true;
    void getUserStats().then(stats => { if (active) setUserBalance(stats.tokenBalance ?? 0); }).catch(() => {});
    return () => { active = false; };
  }, [unlockModalOpen]);

  const onConfirmUnlock = async () => {
    if (!tryoutId || unlockLoading) return;
    setUnlockLoading(true); setUnlockError('');
    try {
      const res = await fetch(`/api/proxy/tryout/${encodeURIComponent(tryoutId)}/unlock`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ expectedSolutionPrice: cost }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) { setUnlockModalOpen(false); onUnlocked(); }
        throw new Error(data.message || 'Gagal membuka pembahasan.');
      }
      toast.success(data.message || 'Hasil dan pembahasan terbuka.');
      setUnlockModalOpen(false);
      invalidateDashboardCache(); invalidateTryoutCatalogCache(); onUnlocked();
    } catch (error) { setUnlockError(error instanceof Error ? error.message : 'Gagal membuka pembahasan.'); }
    finally { setUnlockLoading(false); }
  };
  return { unlockModalOpen, setUnlockModalOpen, unlockLoading, unlockError, userBalance, onConfirmUnlock };
}

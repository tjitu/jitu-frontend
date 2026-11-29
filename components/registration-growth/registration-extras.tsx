'use client';
import { Trophy } from 'lucide-react';
import type { GrowthConfig } from '@/lib/growth/types';

/** Prize announcement shared by the pending and success registration modals. Hidden when prizes are disabled. */
export function PrizeAnnouncement({ config }: { config: GrowthConfig }) {
  if (!config.prize.enabled) return null;
  return <section className="flex items-start gap-2 rounded-lg bg-yellow-100 p-3 text-yellow-700">
    <Trophy className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
    <h3 className="text-sm font-semibold">Hadiah Saldo E-Wallet untuk {config.prize.winners} Besar!</h3>
  </section>;
}

/** Optional community invitation. Never affects eligibility, verification or access. */
export function CommunityInvitation({ config, onClick }: { config: GrowthConfig; onClick?: () => void }) {
  if (!config.community.enabled || !config.community.url) return null;
  return <section className="space-y-2">
    <h3 className="text-sm font-semibold text-text">Jangan sampai ketinggalan informasi tryout!</h3>
    <p className="text-sm text-text-body">Yuk, gabung Komunitas JITU untuk mendapatkan:</p>
    <ul className="list-disc space-y-1 pl-4 text-sm text-text-body">
      <li>Update dan reminder tryout</li><li>Pengumuman hasil dan pemenang</li><li>Diskusi soal UTBK</li><li>Informasi tryout berikutnya</li>
    </ul>
    <a href={config.community.url} target="_blank" rel="noopener noreferrer" onClick={onClick}
      className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      Gabung Komunitas JITU
    </a>
  </section>;
}

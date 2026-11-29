import { Medal } from 'lucide-react';

const medalStyles: Record<number, string> = {
  1: 'text-amber-500 fill-amber-400',
  2: 'text-slate-400 fill-slate-300',
  3: 'text-amber-700 fill-amber-600',
};

export function LeaderboardRankBadge({ rank }: { rank: number }) {
  const medal = medalStyles[rank];
  return <span className={`inline-flex items-center gap-1 font-mono tabular-nums ${medal ? `font-bold ${medal}` : 'font-medium text-text-muted'}`}>
    {medal && <Medal className={`w-4 h-4 ${medal}`} />}
    <span>#{String(rank).padStart(2, '0')}</span>
  </span>;
}

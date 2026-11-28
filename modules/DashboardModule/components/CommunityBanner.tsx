import { ArrowUpRight, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function CommunityBanner() {
  return <section aria-labelledby="dashboard-community-title" className="rounded-xl border border-yellow-300 bg-yellow-100 p-5 sm:p-6">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex items-start gap-3 sm:gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-ink-900" aria-hidden="true">
          <UsersRound className="size-6" />
        </span>
        <div className="space-y-1.5">
          <h2 id="dashboard-community-title" className="text-lg font-bold leading-snug text-ink-900 sm:text-xl">Belajar bareng di Komunitas JITU</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-700">Dapatkan update tryout, pengumuman hasil, dan teman diskusi soal untuk persiapan UTBK 2027.</p>
        </div>
      </div>
      <Button asChild variant="primary" className="w-full sm:w-auto">
        <a href="/komunitas" target="_blank" rel="noopener noreferrer">Gabung Komunitas JITU<ArrowUpRight className="size-4" aria-hidden="true" /></a>
      </Button>
    </div>
  </section>;
}

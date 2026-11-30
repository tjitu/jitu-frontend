'use client';

import Link from 'next/link';
import { TryoutSlotCard } from '@/components/ui/tryout-slot';
import { useLandingTryouts } from '../hooks/useLandingTryouts';

export function TryoutScheduleSection() {
  const { slots, status } = useLandingTryouts();

  return (
    <section id="jadwal" className="py-16 lg:py-24 bg-surface border-b border-border relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-[url('/white-speckled-paper.svg')] bg-repeat pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-8 space-y-10">
        <div className="space-y-2">
          <div className="text-label text-primary">Jadwal tryout</div>
          <h2 className="text-h1 text-text">
            Pilih tryout, kerjakan{' '}
            <span className="bg-accent text-on-accent font-black px-2 py-0.5 rounded-xs inline-block">GRATIS</span>
          </h2>
          <p className="text-base text-text-body">Cek periode dan detail setiap tryout sebelum daftar.</p>
        </div>

        {status === 'ready' && slots.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {slots.map((slot) => <TryoutSlotCard key={slot.id} slot={slot} />)}
          </div>
        ) : (
          <p role="status" className="rounded-lg border border-border bg-surface p-6 text-text-muted">
            {status === 'loading' ? 'Memuat jadwal tryout…'
              : status === 'error' ? 'Jadwal tryout belum bisa dimuat. Coba muat ulang halaman.'
                : 'Belum ada jadwal tryout yang dipublikasikan.'}
          </p>
        )}

        <Link href="/tryout" className="inline-flex items-center min-h-11 font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-focus">
          Lihat semua tryout →
        </Link>
      </div>
    </section>
  );
}

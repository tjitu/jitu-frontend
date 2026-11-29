"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { invalidateDashboardCache } from '@/lib/api/DashboardApi';

export function useTryoutCoinReturn() {
  const router = useRouter();
  const [tryoutId, setTryoutId] = useState('');
  useEffect(() => {
    setTryoutId(new URLSearchParams(window.location.search).get('tryout') ?? '');
  }, []);
  const returnUrl = tryoutId ? `/tryout/${encodeURIComponent(tryoutId)}?upgrade=true` : '';
  const onPaymentConfirmed = () => {
    invalidateDashboardCache();
    if (returnUrl) router.push(returnUrl);
    else router.refresh();
  };
  return { returnUrl, onPaymentConfirmed };
}

export function TryoutCoinReturn({ href }: { href: string }) {
  if (!href) return null;
  return (
    <div className="rounded-xl border border-border bg-surface p-4 text-sm text-text-body">
      <p>Setelah coin masuk, kembali ke tryout untuk mengonfirmasi pemakaian coin dan membuka hasil lengkap.</p>
      <Link className="mt-2 inline-flex font-semibold text-primary hover:underline" href={href}>Kembali ke Tryout →</Link>
    </div>
  );
}

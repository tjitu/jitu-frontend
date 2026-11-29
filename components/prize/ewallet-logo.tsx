'use client';
import { useState } from 'react';
import type { EwalletProvider } from '@/lib/api/prize';

const BRAND: Record<EwalletProvider, { label: string; color: string; src: string }> = {
  GOPAY: { label: 'GoPay', color: '#00AED6', src: '/logos/ewallet/gopay.svg' },
  OVO: { label: 'OVO', color: '#4C3494', src: '/logos/ewallet/ovo.svg' },
  DANA: { label: 'DANA', color: '#118EEA', src: '/logos/ewallet/dana.svg' },
};

/**
 * Official brand logo from /public/logos/ewallet/{gopay,ovo,dana}.svg when present.
 * Falls back to a brand-colored wordmark so the UI never shows a broken image.
 */
export function EwalletLogo({ provider, size = 28 }: { provider: EwalletProvider; size?: number }) {
  const brand = BRAND[provider];
  const [failed, setFailed] = useState(false);
  if (!failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={brand.src} alt={brand.label} height={size} style={{ height: size, width: 'auto', maxWidth: size * 3 }} onError={() => setFailed(true)} />;
  }
  return <span aria-label={brand.label} className="font-black tracking-tight" style={{ color: brand.color, fontSize: size * 0.7, lineHeight: 1 }}>{brand.label}</span>;
}

'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { BACKEND_URL } from '@/lib/api';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface NotificationItem { id: string; type: string; title: string; message: string; href: string | null; readAt: string | null; createdAt: string }

/** In-app participant notifications (registration decisions, results, prize claim and payout updates). */
export function NotificationBell() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/notifications`, { credentials: 'include', cache: 'no-store' });
      if (!res.ok) throw new Error('failed');
      const data = await res.json() as { items: NotificationItem[]; unread: number };
      setItems(data.items); setUnread(data.unread); setFailed(false);
    } catch { setFailed(true); }
  }, []);
  useEffect(() => {
    void load();
    const timer = setInterval(() => { if (document.visibilityState === 'visible') void load(); }, 60000);
    window.addEventListener('focus', load);
    return () => { clearInterval(timer); window.removeEventListener('focus', load); };
  }, [load]);
  async function markRead(ids?: string[]) {
    setItems(prev => prev.map(item => (!ids || ids.includes(item.id) ? { ...item, readAt: item.readAt ?? new Date().toISOString() } : item)));
    setUnread(prev => (ids ? Math.max(0, prev - ids.length) : 0));
    await fetch(`${BACKEND_URL}/notifications/read`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ids ? { ids } : {}) }).catch(() => {});
  }
  return <DropdownMenu onOpenChange={open => { if (open) void load(); }}>
    <DropdownMenuTrigger asChild>
      <button type="button" aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
        className="relative inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface text-text-body hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <Bell className="size-4" aria-hidden="true" />
        {unread > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-danger px-1 text-center text-[10px] font-bold leading-4 text-white">{unread > 9 ? '9+' : unread}</span>}
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-[min(92vw,22rem)] p-0">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-sm font-semibold text-text">Notifikasi</span>
        {unread > 0 && <button type="button" className="text-xs text-primary underline" onClick={() => void markRead()}>Tandai semua dibaca</button>}
      </div>
      <ul className="max-h-[60vh] overflow-y-auto">
        {items.length === 0 && <li className="px-3 py-6 text-center text-sm text-text-muted">{failed ? 'Notifikasi belum dapat dimuat.' : 'Belum ada notifikasi.'}</li>}
        {items.map(item => {
          const body = <><span className="flex items-center gap-2 text-sm font-semibold text-text">{!item.readAt && <span className="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />}{item.title}</span>
            <span className="mt-0.5 block text-xs text-text-body">{item.message}</span></>;
          const cls = 'block w-full border-b border-border/60 px-3 py-2.5 text-left hover:bg-surface-muted focus-visible:bg-surface-muted';
          return <li key={item.id}>{item.href
            ? <Link href={item.href} className={cls} onClick={() => { if (!item.readAt) void markRead([item.id]); }}>{body}</Link>
            : <button type="button" className={cls} onClick={() => { if (!item.readAt) void markRead([item.id]); }}>{body}</button>}</li>;
        })}
      </ul>
    </DropdownMenuContent>
  </DropdownMenu>;
}

import type { TryoutSlotItem } from '@/components/ui/tryout-slot';
import type { LandingTryout } from '@/lib/api/landing-tryouts';

const dateFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function timestamp(value: string | null) {
  const time = value ? Date.parse(value) : NaN;
  return Number.isFinite(time) ? time : null;
}

export function toLandingTryoutSlots(tryouts: LandingTryout[], now = Date.now()): TryoutSlotItem[] {
  const slots = tryouts.filter((tryout) => tryout.isPublic).map((tryout) => {
    const start = timestamp(tryout.scheduledStart);
    const end = timestamp(tryout.scheduledEnd);
    const state = end !== null && now >= end ? 'done'
      : start !== null && now >= start ? 'open' : 'upcoming';
    const date = start !== null ? dateFormat.format(start) : 'Jadwal segera diumumkan';
    const endDate = end !== null ? dateFormat.format(end) : null;
    const schedule = [
      start !== null ? `Mulai ${timeFormat.format(start)} WIB` : null,
      end !== null ? `Selesai ${endDate}, ${timeFormat.format(end)} WIB` : null,
    ].filter(Boolean).join(' · ');
    const slot: TryoutSlotItem = {
      id: tryout.id,
      number: Number(tryout.number) || 0,
      customNumberLabel: tryout.badge || 'Tryout SNBT',
      title: tryout.title,
      displayDate: date,
      scheduleLabel: schedule,
      windowLabel: 'Gratis dikerjakan',
      subtestInfo: tryout.solutionPrice > 0
        ? `Pembahasan ${tryout.solutionPrice.toLocaleString('id-ID')} coin`
        : 'Pembahasan gratis',
      participants: tryout.participants,
      state,
      customChipLabel: state === 'done' ? 'Selesai' : state === 'open' ? 'Berlangsung'
        : tryout.registrationOpen ? 'Pendaftaran dibuka' : 'Segera',
      actionLabel: tryout.registrationOpen && state !== 'done' ? 'Daftar gratis' : 'Lihat tryout',
      href: `/tryout/${encodeURIComponent(tryout.id)}`,
    };
    return { slot, start, end, priority: state === 'open' ? 0 : state === 'upcoming' ? 1 : 2 };
  });
  return slots.sort((a, b) => a.priority - b.priority || (
    a.priority === 2 ? (b.end ?? 0) - (a.end ?? 0)
      : (a.start ?? Infinity) - (b.start ?? Infinity)
  ) || a.slot.id.localeCompare(b.slot.id)).slice(0, 6).map(({ slot }) => slot);
}

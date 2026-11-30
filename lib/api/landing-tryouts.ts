export interface LandingTryout {
  id: string;
  number: string;
  badge?: string;
  title: string;
  isPublic: boolean;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  registrationOpen: boolean;
  solutionPrice: number;
  participants: number;
}

export async function getLandingTryouts(signal?: AbortSignal): Promise<LandingTryout[]> {
  // Always use the public catalog, even when an admin visits the landing page.
  const response = await fetch('/api/proxy/tryout', {
    credentials: 'omit',
    cache: 'no-store',
    signal,
  });
  if (!response.ok) throw new Error('Gagal mengambil jadwal tryout');
  const data: LandingTryout[] = await response.json();
  if (!Array.isArray(data)) throw new Error('Jadwal tryout tidak tersedia');
  return data.filter((tryout) => tryout.isPublic);
}

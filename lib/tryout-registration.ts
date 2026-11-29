import { registrationLabel } from './growth/registration-label';
import type { VerificationStatus } from './growth/types';

interface RegistrationState {
  registrationOpen?: boolean;
  verificationStatus?: VerificationStatus | null;
  isSandboxPreview?: boolean;
  canBypassSchedule?: boolean;
}

export function isTryoutRegistrationClosed(tryout: RegistrationState) {
  return tryout.registrationOpen === false && !tryout.isSandboxPreview && !tryout.canBypassSchedule;
}

export function tryoutRegistrationLabel(tryout: RegistrationState, fallback = 'Daftar tryout') {
  return isTryoutRegistrationClosed(tryout) ? 'Lihat Tryout' : registrationLabel(tryout.verificationStatus, fallback);
}

export function tryoutCoinShopUrl(id: string) {
  return `/shop?tryout=${encodeURIComponent(id)}`;
}

import type { ParticipantDetails } from './types';

export const emptyParticipantDetails: ParticipantDetails = { phoneNumber: '', email: '', school: '' };
export function normalizeWhatsApp(value: string) {
  const phone = value.trim().replace(/[\s().-]/g, '');
  if (phone.startsWith('0')) return `+62${phone.slice(1)}`;
  if (phone.startsWith('62')) return `+${phone}`;
  return phone;
}
export function validParticipantDetails(value: ParticipantDetails) {
  return /^\+[1-9]\d{8,14}$/.test(normalizeWhatsApp(value.phoneNumber)) &&
    value.email.trim().length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(value.email.trim()) &&
    value.school.trim().length >= 2 && value.school.trim().length <= 150;
}

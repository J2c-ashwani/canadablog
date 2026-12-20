export const DELIVERY_EMAIL_ERROR = 'Enter a valid delivery email before continuing to PayPal.';

// A usable address, not proof of inbox ownership.
export function normalizeDeliveryEmail(value: unknown): string {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  const parts = email.split('@');
  if (parts.length !== 2 || email.length > 254) return '';
  const [local, domain] = parts;
  if (!local || local.length > 64 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) ||
      local.startsWith('.') || local.endsWith('.') || local.includes('..')) return '';
  const labels = domain.split('.');
  if (labels.length < 2 || !/[a-z]/.test(labels[labels.length - 1]) || labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return '';
  if (domain === 'checkout.fsidigital.ca' || /(?:^|\.)(?:example\.(?:com|net|org)|invalid|test|localhost|example)$/.test(domain)) return '';
  return email;
}

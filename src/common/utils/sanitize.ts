import { omit } from '../utils/omit';

const CLIENT_SENSITIVE = ['otp_hash', 'otp_expires'] as const;
const ADMIN_SENSITIVE = ['password_hash'] as const;

export function sanitizeClient<T extends Record<string, unknown>>(client: T) {
  return omit(client, [...CLIENT_SENSITIVE]);
}

export function sanitizeAdmin<T extends Record<string, unknown>>(admin: T) {
  return omit(admin, [...ADMIN_SENSITIVE]);
}

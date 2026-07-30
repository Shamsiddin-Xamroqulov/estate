/** Uzbekistan mobile phone numbers (+998 XX XXXXXXX) */
export const UZ_PHONE_REGEX =
  /^\+?998(33|50|55|77|88|90|91|93|94|95|97|98|99)\d{7}$/;

export const UZ_PHONE_MESSAGE =
  'Phone number must be a valid Uzbekistan number (e.g. +998901234567)';

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('998') ? `+${digits}` : `+998${digits}`;
}

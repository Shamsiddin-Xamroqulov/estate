import { normalizePhone, UZ_PHONE_REGEX } from './phone';

describe('phone helpers', () => {
  it('normalizes numbers without plus', () => {
    expect(normalizePhone('998901234567')).toBe('+998901234567');
  });

  it('keeps plus-prefixed numbers', () => {
    expect(normalizePhone('+998901234567')).toBe('+998901234567');
  });

  it('accepts common UZ prefixes', () => {
    expect(UZ_PHONE_REGEX.test('+998901234567')).toBe(true);
    expect(UZ_PHONE_REGEX.test('+998331234567')).toBe(true);
    expect(UZ_PHONE_REGEX.test('+998771234567')).toBe(true);
    expect(UZ_PHONE_REGEX.test('+998111234567')).toBe(false);
  });
});

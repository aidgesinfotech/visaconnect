/** Supported dial codes — only India for now; add more later. */
export const PHONE_COUNTRY_CODES = [
  { dial: '+91', iso2: 'IN', label: 'India', nationalLength: 10 },
];

export const DEFAULT_PHONE_DIAL = '+91';

export function digitsOnly(value = '') {
  return String(value).replace(/\D/g, '');
}

export function parsePhoneValue(value = '', fallbackDial = DEFAULT_PHONE_DIAL) {
  const raw = String(value || '').trim();
  const digits = digitsOnly(raw);

  for (const country of PHONE_COUNTRY_CODES) {
    const codeDigits = digitsOnly(country.dial);
    if (raw.startsWith(country.dial) || digits.startsWith(codeDigits)) {
      return {
        dial: country.dial,
        national: digits.slice(codeDigits.length),
      };
    }
  }

  // Common India local formats: 10 digits, or leading 0
  if (digits.length === 10 || (digits.length === 11 && digits.startsWith('0'))) {
    return {
      dial: fallbackDial,
      national: digits.length === 11 ? digits.slice(1) : digits,
    };
  }

  return { dial: fallbackDial, national: digits };
}

export function composePhone(dial = DEFAULT_PHONE_DIAL, national = '') {
  const code = String(dial || DEFAULT_PHONE_DIAL).trim() || DEFAULT_PHONE_DIAL;
  const local = digitsOnly(national);
  if (!local) return '';
  return `${code}${local}`;
}

export function isValidPhone(value = '') {
  const { dial, national } = parsePhoneValue(value);
  const country = PHONE_COUNTRY_CODES.find((item) => item.dial === dial);
  if (!country) return false;
  return national.length === country.nationalLength;
}

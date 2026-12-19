import { useId, useMemo } from 'react';
import { ChevronDown, Phone } from 'lucide-react';
import {
  DEFAULT_PHONE_DIAL,
  PHONE_COUNTRY_CODES,
  composePhone,
  digitsOnly,
  parsePhoneValue,
} from '../utils/phone';

const VARIANTS = {
  auth: {
    wrap: 'flex overflow-hidden rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] focus-within:border-[#0847BA] focus-within:bg-white',
    select: 'min-h-[44px] cursor-pointer appearance-none border-0 border-r border-[#e7e8ec] bg-transparent py-2.5 pl-3 pr-7 text-sm font-semibold text-[#142a49] outline-none',
    input: 'min-h-[44px] min-w-0 flex-1 border-0 bg-transparent py-2.5 pl-2.5 pr-3 text-sm text-[#0a0a0b] outline-none placeholder:text-[#9aa3b2]',
    icon: true,
  },
  field: {
    wrap: 'mt-1 flex overflow-hidden rounded-xl border border-[#dce7f6] bg-[#f8fbff] focus-within:border-[#0847BA]',
    select: 'min-h-11 cursor-pointer appearance-none border-0 border-r border-[#dce7f6] bg-transparent py-2 pl-3 pr-7 text-sm font-semibold text-[#142a49] outline-none',
    input: 'min-h-11 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-[#142a49] outline-none placeholder:text-[#9bb0c9] sm:text-sm',
    icon: false,
  },
  slim: {
    wrap: 'mt-1 flex overflow-hidden rounded-lg border border-[#dce7f6] bg-white focus-within:border-[#0847BA]',
    select: 'min-h-10 cursor-pointer appearance-none border-0 border-r border-[#dce7f6] bg-[#f8fbff] py-2 pl-2.5 pr-6 text-xs font-semibold text-[#142a49] outline-none',
    input: 'min-h-10 min-w-0 flex-1 border-0 bg-transparent px-2.5 text-sm text-[#142a49] outline-none placeholder:text-[#9bb0c9]',
    icon: false,
  },
};

/**
 * Mobile number input with country-code selector.
 * Currently only +91 (India). Ready to accept more codes later.
 */
export default function PhoneInput({
  id,
  name,
  value = '',
  onChange,
  required = false,
  disabled = false,
  autoComplete = 'tel-national',
  placeholder = '98111 22334',
  variant = 'field',
  className = '',
  label,
  'aria-label': ariaLabel,
}) {
  const uid = useId();
  const inputId = id || `phone-${uid}`;
  const styles = VARIANTS[variant] || VARIANTS.field;

  const parsed = useMemo(() => parsePhoneValue(value), [value]);
  const dial = PHONE_COUNTRY_CODES.some((c) => c.dial === parsed.dial)
    ? parsed.dial
    : DEFAULT_PHONE_DIAL;
  const national = parsed.national;
  const country = PHONE_COUNTRY_CODES.find((c) => c.dial === dial) || PHONE_COUNTRY_CODES[0];
  const fullValue = composePhone(dial, national);

  function emit(nextDial, nextNational) {
    const composed = composePhone(nextDial, nextNational);
    onChange?.(composed);
  }

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={inputId} className="block text-[10px] font-medium tracking-wider text-[#5d6270] uppercase">
          {label}
        </label>
      ) : null}

      <div className={`${styles.wrap} ${label ? 'mt-1' : ''}`}>
        {styles.icon ? (
          <span className="grid shrink-0 place-items-center pl-3 text-[#5d6270]" aria-hidden="true">
            <Phone className="size-4" />
          </span>
        ) : null}

        <div className="relative shrink-0">
          <select
            aria-label="Country code"
            value={DEFAULT_PHONE_DIAL}
            disabled
            className={`${styles.select} cursor-default opacity-100 disabled:opacity-100`}
          >
            <option value={DEFAULT_PHONE_DIAL}>{DEFAULT_PHONE_DIAL}</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-[#7a8ba3]"
          />
        </div>

        <input
          id={inputId}
          type="tel"
          inputMode="numeric"
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={ariaLabel || label || 'Mobile number'}
          value={national}
          maxLength={Math.max(country.nationalLength + 2, 12)}
          onChange={(event) => {
            const next = digitsOnly(event.target.value).slice(0, country.nationalLength);
            emit(DEFAULT_PHONE_DIAL, next);
          }}
          className={styles.input}
        />
      </div>

      {name ? <input type="hidden" name={name} value={fullValue} /> : null}
    </div>
  );
}

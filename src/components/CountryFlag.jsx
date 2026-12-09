import React from 'react';

const SIZES = {
  xs: 'h-3.5 w-5 rounded-[3px]',
  sm: 'h-4 w-6 rounded-[4px]',
  md: 'h-5 w-7 rounded-[4px]',
  lg: 'h-6 w-9 rounded-[5px]',
  xl: 'h-8 w-11 rounded-[6px]',
};

/**
 * Renders the country's crisp local official vector flag SVG (/flags/<iso2>.svg)
 * so every OS (including Windows Chrome) shows the actual colored flag instead of text letters.
 */
export default function CountryFlag({ country, iso2, src, alt, size = 'sm', className = '' }) {
  const code = (iso2 || country?.iso2 || '').toLowerCase();
  const flagSrc = src || country?.flagUrl || (code ? `/flags/${code}.svg` : '');
  const label = alt || country?.name || code.toUpperCase() || 'Flag';
  const sizeCls = SIZES[size] || SIZES.sm;

  if (!flagSrc) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center border border-slate-200 bg-slate-100 text-[10px] font-medium text-slate-600 ${sizeCls} ${className}`}
      >
        {code.toUpperCase() || '•'}
      </span>
    );
  }

  return (
    <img
      src={flagSrc}
      alt={`${label} flag`}
      loading="lazy"
      className={`inline-block shrink-0 border border-black/10 object-cover shadow-[0_1px_2px_rgba(0,0,0,0.08)] ${sizeCls} ${className}`}
    />
  );
}

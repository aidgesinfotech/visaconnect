import { useEffect, useState } from 'react';
import { ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';

const field =
  'mt-1.5 min-h-11 w-full rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 text-base text-[#142a49] focus:border-[#0847BA] focus:outline-none sm:text-sm';

const PROFILE_OPTIONS = [
  { value: 'security_none', label: 'security_none — OCR only' },
  { value: 'security_low', label: 'security_low — lenient' },
  { value: 'security_medium', label: 'security_medium — balanced (recommended)' },
  { value: 'security_high', label: 'security_high — strictest' },
];

export default function AdminVisaVerifyApi({ onRead, onSave, onNotify }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    onRead()
      .then((data) => {
        if (current) setSettings(data);
      })
      .catch((failure) => {
        if (current) setError(failure.message);
      });
    return () => {
      current = false;
    };
  }, [onRead]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    try {
      const updated = await onSave({
        apiKey: values.apiKey,
        webhookSecret: values.webhookSecret,
        profile: values.profile,
        apiUrl: values.apiUrl,
        enabled: values.enabled === 'on',
      });
      setSettings(updated);
      setRevision((value) => value + 1);
      onNotify('Visa Verify API settings saved.');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  if (!settings) {
    return (
      <p
        role={error ? 'alert' : 'status'}
        className="rounded-2xl border border-[#dce7f6] bg-white p-4 text-sm text-[#52647b] shadow-sm"
      >
        {error || 'Loading Visa Verify API settings…'}
      </p>
    );
  }

  const live = settings.enabled && settings.apiKey;

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
        <header className="border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
          <h2 className="text-xl font-semibold text-[#142a49]">Visa Verify API</h2>
          <p className="mt-1 text-sm text-[#52647b]">
            ID Analyzer powers automatic passport bio-page checks. Keys are stored in plaintext for admins (not encrypted, not in .env).
          </p>
        </header>
        <ul className="space-y-2 p-4 text-sm text-[#344e70] sm:p-6">
          <li>
            <span className="font-semibold text-[#142a49]">1.</span> Create a fine-grained key at{' '}
            <a
              href="https://portal.idanalyzer.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0847BA] hover:underline"
            >
              portal.idanalyzer.com <ExternalLink className="size-3" />
            </a>
            , recharge wallet credits, paste the key below.
          </li>
          <li>
            <span className="font-semibold text-[#142a49]">2.</span> Paste the Webhook Signing Secret (same page). Optional until you set a public webhook URL on a KYC profile.
          </li>
          <li>
            <span className="font-semibold text-[#142a49]">3.</span> Keep <span className="font-semibold">Enabled</span> on. Customer country selection unlocks only after a successful auto-verify.
          </li>
          <li>
            <span className="font-semibold text-[#142a49]">Webhook URL:</span>{' '}
            <code className="rounded bg-[#f3f7fd] px-1.5 py-0.5 text-xs text-[#0847BA]">
              /api/webhooks/idanalyzer
            </code>{' '}
            on your public HTTPS domain.
          </li>
        </ul>
      </section>

      <form key={revision} onSubmit={submit} className="overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dfedff] text-[#0847BA]">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-[#142a49]">ID Analyzer credentials</h2>
              <p className="mt-1 text-sm text-[#52647b]">
                Full values are visible here for admins — copy/paste ready, no masking.
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              live ? 'bg-[#e8f8ef] text-[#0f7a3f]' : 'bg-white text-[#0847BA]'
            }`}
          >
            <Sparkles aria-hidden="true" className="size-3.5" />
            {live ? 'Live' : 'Setup required'}
          </span>
        </header>

        <div className="grid gap-4 p-4 text-sm font-semibold text-[#344e70] sm:grid-cols-2 sm:p-6">
          <label className="flex items-center gap-2 sm:col-span-2">
            <input
              name="enabled"
              type="checkbox"
              defaultChecked={settings.enabled}
              className="size-4 rounded border-[#c5d3e8] text-[#0847BA] focus:ring-[#0847BA]"
            />
            <span>Enabled — run live passport auto-verify</span>
          </label>

          <label className="sm:col-span-2">
            API key
            <input
              name="apiKey"
              type="text"
              defaultValue={settings.apiKey}
              maxLength={500}
              autoComplete="off"
              spellCheck={false}
              className={`${field} font-mono text-xs sm:text-sm`}
              placeholder="idk_…"
            />
          </label>

          <label className="sm:col-span-2">
            Webhook signing secret
            <input
              name="webhookSecret"
              type="text"
              defaultValue={settings.webhookSecret}
              maxLength={500}
              autoComplete="off"
              spellCheck={false}
              className={`${field} font-mono text-xs sm:text-sm`}
              placeholder="Paste webhook signing secret"
            />
          </label>

          <label>
            KYC profile
            <select name="profile" defaultValue={settings.profile || 'security_medium'} className={field}>
              {PROFILE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Scan API URL
            <input
              name="apiUrl"
              type="url"
              defaultValue={settings.apiUrl || 'https://api2.idanalyzer.com/scan'}
              maxLength={255}
              autoComplete="off"
              spellCheck={false}
              className={`${field} font-mono text-xs sm:text-sm`}
            />
          </label>
        </div>

        {error ? (
          <p role="alert" className="px-4 pb-2 text-sm text-rose-700 sm:px-6">
            {error}
          </p>
        ) : null}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e9f7] bg-[#f8fbff] px-4 py-4 sm:px-6">
          <p className="text-xs text-[#7a8ba3]">
            Saved in database for admins only. Server reads these on every passport verify.
          </p>
          <button
            type="submit"
            disabled={busy}
            className="btn-brand-blue inline-flex min-h-10 cursor-pointer items-center rounded-xl px-4 text-sm font-semibold disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Save Visa Verify API'}
          </button>
        </footer>
      </form>
    </div>
  );
}

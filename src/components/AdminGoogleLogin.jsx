import { useEffect, useState } from 'react';
import { Check, Copy, Eye, EyeOff, KeyRound } from 'lucide-react';

const field = 'mt-1.5 min-h-11 w-full rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 text-base text-[#142a49] focus:border-[#0847BA] focus:outline-none sm:text-sm';
const callbackPath = '/api/auth/customer/google/callback';
const mailDomain = 'visaigo.com';
const loopbackHosts = new Set(['localhost', '127.0.0.1']);

function suggestedRedirect() {
  if (typeof window === 'undefined') return `http://localhost:3000${callbackPath}`;
  return `${window.location.origin}${callbackPath}`;
}

function preferredRedirect(saved) {
  const fallback = suggestedRedirect();
  if (!saved) return fallback;
  try {
    const stored = new URL(saved);
    const current = new URL(fallback);
    if (
      stored.pathname === callbackPath
      && loopbackHosts.has(stored.hostname)
      && loopbackHosts.has(current.hostname)
      && stored.hostname !== current.hostname
    ) {
      return fallback;
    }
  } catch {
    return fallback;
  }
  return saved;
}

export default function AdminGoogleLogin({ onRead, onSave, onNotify }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [copied, setCopied] = useState(false);
  const [revision, setRevision] = useState(0);
  const domain = settings?.mailDomain || mailDomain;
  const redirectHint = preferredRedirect(settings?.redirectUri);
  const liveRedirect = `https://${domain}${callbackPath}`;

  useEffect(() => {
    let current = true;
    onRead().then((data) => { if (current) setSettings(data); })
      .catch((failure) => { if (current) setError(failure.message); });
    return () => { current = false; };
  }, [onRead]);

  async function copyRedirect() {
    const value = preferredRedirect(settings?.redirectUri);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Copy failed. Select the redirect URL manually.', 'error');
    }
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      const updated = await onSave(Object.fromEntries(new FormData(form)));
      setSettings(updated);
      setShowSecret(false);
      setRevision((value) => value + 1);
      onNotify('Google Login settings saved.');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  if (!settings) {
    return (
      <p role={error ? 'alert' : 'status'} className="rounded-2xl border border-[#dce7f6] bg-white p-4 text-sm text-[#52647b] shadow-sm">
        {error || 'Loading Google Login settings…'}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
        <header className="border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
          <h2 className="text-xl font-semibold text-[#142a49]">How to connect Google</h2>
          <p className="mt-1 text-sm text-[#52647b]">
            Customer portal only. Use mail domain <span className="font-semibold text-[#0847BA]">{domain}</span> on the OAuth consent screen.
          </p>
        </header>
        <ol className="space-y-3 p-4 text-sm text-[#344e70] sm:p-6">
          <li><span className="font-semibold text-[#142a49]">1.</span> Open Google Cloud Console → APIs &amp; Services → Credentials.</li>
          <li><span className="font-semibold text-[#142a49]">2.</span> OAuth consent screen → Authorized domains → add <span className="font-mono font-semibold text-[#0847BA]">{domain}</span>.</li>
          <li><span className="font-semibold text-[#142a49]">3.</span> Create OAuth client ID → Application type <span className="font-semibold">Web application</span>.</li>
          <li><span className="font-semibold text-[#142a49]">4.</span> Add this exact Authorized redirect URI in Google Cloud:
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="break-all rounded-lg border border-[#dce7f6] bg-[#f8fbff] px-3 py-2 text-xs text-[#0847BA]">{redirectHint}</code>
              <button type="button" onClick={copyRedirect} className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce7f6] bg-white px-3 text-xs font-semibold text-[#0847BA] hover:bg-[#edf4ff]">
                {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-2 text-xs font-normal text-[#52647b]">Live site: <span className="font-mono text-[#0847BA]">{liveRedirect}</span></p>
          </li>
          <li><span className="font-semibold text-[#142a49]">5.</span> Paste Client ID + Client Secret here and save. Customer Sign in will show Continue with Google.</li>
        </ol>
      </section>

      <form key={revision} onSubmit={submit} className="overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dfedff] text-[#0847BA]">
              <KeyRound aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-[#142a49]">Customer Google Login</h2>
              <p className="mt-1 text-sm text-[#52647b]">
                Credentials stay encrypted on the server. Signed-in admins can view the saved Client Secret here.
              </p>
            </div>
          </div>
          <span className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${settings.enabled ? 'bg-[#e8f8ef] text-[#0f7a3f]' : 'bg-white text-[#0847BA]'}`}>
            {settings.enabled ? 'Configured' : 'Setup required'}
          </span>
        </header>

        <div className="grid gap-4 p-4 text-sm font-semibold text-[#344e70] sm:grid-cols-2 sm:p-6">
          <label className="sm:col-span-2">Google Client ID
            <input
              name="clientId"
              type="text"
              required
              defaultValue={settings.clientId}
              maxLength={255}
              autoComplete="off"
              className={field}
              placeholder="123456789-abc.apps.googleusercontent.com"
            />
          </label>

          <label className="sm:col-span-2">Google Client Secret
            <div className="relative">
              <input
                name="clientSecret"
                type={showSecret ? 'text' : 'password'}
                required={!settings.clientSecret}
                maxLength={255}
                defaultValue={settings.clientSecret || ''}
                autoComplete="new-password"
                className={`${field} pr-12`}
                placeholder="Enter the matching Client Secret"
              />
              <button
                type="button"
                aria-label={showSecret ? 'Hide client secret' : 'Show client secret'}
                aria-pressed={showSecret}
                onClick={() => setShowSecret((value) => !value)}
                className="absolute top-[calc(0.375rem+2px)] right-1 grid size-11 cursor-pointer place-items-center rounded-lg text-[#0847BA] hover:bg-[#edf4ff]"
              >
                {showSecret ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
              </button>
            </div>
          </label>

          <label className="sm:col-span-2">Authorized redirect URL
            <input
              name="redirectUri"
              type="url"
              required
              defaultValue={redirectHint}
              maxLength={400}
              className={field}
              aria-describedby="google-callback-help"
            />
            <span id="google-callback-help" className="mt-1.5 block text-xs font-normal text-[#52647b]">
              Must match Google Cloud exactly. Local uses this browser host. Live uses <span className="font-mono text-[#0847BA]">{liveRedirect}</span>.
            </span>
          </label>

          {!settings.canSave && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm font-normal text-amber-900 sm:col-span-2">
              Set <code className="font-mono">GOOGLE_CONFIG_KEY</code> or <code className="font-mono">PAYMENT_CONFIG_KEY</code> on the server before saving credentials, then restart the API.
            </p>
          )}
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-normal text-rose-800 sm:col-span-2">{error}</p>}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e9f7] bg-[#f8fbff] p-4 sm:px-6">
          <p className="text-xs text-[#52647b]">
            {settings.clientSecret
              ? 'Saved Client Secret is loaded. Use Show to reveal it.'
              : settings.secretSaved
                ? 'Secret is stored, but could not be decrypted with the current server key.'
                : 'Client secret has not been saved yet.'}
          </p>
          <button
            type="submit"
            disabled={busy || !settings.canSave}
            className="btn-brand-blue min-h-11 rounded-xl px-4 text-sm font-semibold enabled:cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Save Google Login'}
          </button>
        </footer>
      </form>
    </div>
  );
}

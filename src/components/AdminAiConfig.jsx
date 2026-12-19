import { useEffect, useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';

const field = 'mt-1.5 min-h-11 w-full rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 text-base text-[#142a49] focus:border-[#0847BA] focus:outline-none sm:text-sm';

export default function AdminAiConfig({ onRead, onSave, onNotify }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    onRead()
      .then((data) => { if (current) setSettings(data); })
      .catch((failure) => { if (current) setError(failure.message); });
    return () => { current = false; };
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
        displayName: values.displayName,
        projectName: values.projectName,
        projectNumber: values.projectNumber,
        model: values.model,
        enabled: values.enabled === 'on',
      });
      setSettings(updated);
      setRevision((value) => value + 1);
      onNotify('AI assistant settings saved.');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  if (!settings) {
    return (
      <p role={error ? 'alert' : 'status'} className="rounded-2xl border border-[#dce7f6] bg-white p-4 text-sm text-[#52647b] shadow-sm">
        {error || 'Loading AI assistant settings…'}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
        <header className="border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
          <h2 className="text-xl font-semibold text-[#142a49]">How VISAIGO AI works</h2>
          <p className="mt-1 text-sm text-[#52647b]">
            The assistant answers from local VISAIGO knowledge first. Google AI Studio is used only when the local engine is unsure.
          </p>
        </header>
        <ul className="space-y-2 p-4 text-sm text-[#344e70] sm:p-6">
          <li><span className="font-semibold text-[#142a49]">1.</span> Paste your Google AI Studio API key and project details below (stored in plaintext for admins).</li>
          <li><span className="font-semibold text-[#142a49]">2.</span> Keep <span className="font-semibold">Enabled</span> on so weak assistant matches can call Gemini.</li>
          <li><span className="font-semibold text-[#142a49]">3.</span> Gemini stays VISAIGO-only: no competitor promotion and no agent contact details.</li>
        </ul>
      </section>

      <form key={revision} onSubmit={submit} className="overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#dfedff] text-[#0847BA]">
              <Bot aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-[#142a49]">Google AI Studio</h2>
              <p className="mt-1 text-sm text-[#52647b]">
                API key and project metadata for the in-app AI assistant. Values are shown in full for admins.
              </p>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${settings.enabled && settings.apiKey ? 'bg-[#e8f8ef] text-[#0f7a3f]' : 'bg-white text-[#0847BA]'}`}>
            <Sparkles aria-hidden="true" className="size-3.5" />
            {settings.enabled && settings.apiKey ? 'Live' : 'Setup required'}
          </span>
        </header>

        <div className="grid gap-4 p-4 text-sm font-semibold text-[#344e70] sm:grid-cols-2 sm:p-6">
          <label className="sm:col-span-2">API key
            <input
              name="apiKey"
              type="text"
              required
              defaultValue={settings.apiKey}
              maxLength={500}
              autoComplete="off"
              spellCheck={false}
              className={`${field} font-mono text-xs sm:text-sm`}
              placeholder="Paste Google AI Studio API key"
            />
          </label>

          <label>Name
            <input
              name="displayName"
              type="text"
              defaultValue={settings.displayName}
              maxLength={120}
              className={field}
              placeholder="Storsee"
            />
          </label>

          <label>Model
            <input
              name="model"
              type="text"
              defaultValue={settings.model || 'gemini-3.5-flash-lite'}
              maxLength={120}
              className={field}
              placeholder="gemini-3.5-flash-lite"
            />
          </label>

          <label className="sm:col-span-2">Project name
            <input
              name="projectName"
              type="text"
              defaultValue={settings.projectName}
              maxLength={255}
              className={field}
              placeholder="projects/966447854231"
            />
          </label>

          <label className="sm:col-span-2">Project number
            <input
              name="projectNumber"
              type="text"
              defaultValue={settings.projectNumber}
              maxLength={64}
              className={field}
              placeholder="966447854231"
            />
          </label>

          <label className="flex items-center gap-3 rounded-xl border border-[#dce7f6] bg-[#f8fbff] px-3 py-3 font-semibold text-[#142a49] sm:col-span-2">
            <input
              name="enabled"
              type="checkbox"
              defaultChecked={Boolean(settings.enabled)}
              className="size-4 rounded border-[#0847BA] text-[#0847BA] focus:ring-[#0847BA]"
            />
            Enable Google AI fallback when local answers are unsure
          </label>

          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-normal text-rose-800 sm:col-span-2">{error}</p>}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e0e9f7] bg-[#f8fbff] p-4 sm:px-6">
          <p className="text-xs text-[#52647b]">
            Key stays on the server for `/api/assistant/ask`. It is never sent to the public browser.
          </p>
          <button
            type="submit"
            disabled={busy}
            className="btn-brand-blue min-h-11 rounded-xl px-4 text-sm font-semibold enabled:cursor-pointer disabled:opacity-60"
          >
            {busy ? 'Saving…' : 'Save AI settings'}
          </button>
        </footer>
      </form>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { isDemoCheckoutEnabled, setDemoCheckoutEnabled } from './checkout';
import { CreditCard, Eye, EyeOff, KeyRound } from 'lucide-react';

const field = 'mt-1 min-h-10 w-full rounded-lg border border-[#dce7f6] bg-white px-3 text-sm text-[#142a49]';
const card = 'rounded-xl border border-[#e3ebf7] bg-white p-3 shadow-sm sm:p-4';

function SaveForm({ title, description, icon: Icon = CreditCard, onSave, onNotify, children }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onSave(new FormData(event.currentTarget));
      onNotify('Settings saved.');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className={card}>
      <div className="flex items-start gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#edf4ff] text-[#0847BA]"><Icon aria-hidden="true" className="size-4" /></span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#142a49] sm:text-base">{title}</h2>
          <p className="mt-0.5 text-xs text-[#52647b] sm:text-sm">{description}</p>
        </div>
      </div>
      <div className="mt-3 grid gap-3 text-sm font-medium text-[#344e70] sm:grid-cols-2">{children}</div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-2.5 text-sm text-rose-800">{error}</p>}
      <button type="submit" disabled={busy} className="btn-brand-blue mt-3 min-h-10 w-full rounded-lg px-4 text-sm font-semibold disabled:opacity-50 sm:w-auto">{busy ? 'Saving…' : 'Save changes'}</button>
    </form>
  );
}

export function CustomerPlans({ settings, onSave, onNotify }) {
  const durationDays = Math.max(1, Number(settings.passDays) || 1);
  return (
    <SaveForm
      key={`${settings.passFeeInr}:${settings.passDays}`}
      title="Destination pass"
      description="Set the price and access period in days for new customer purchases. 1 day = 24 hours of access."
      onNotify={onNotify}
      onSave={(data) =>
        onSave({
          passFeeInr: Number(data.get('amount')),
          passDays: Number(data.get('duration')),
        })
      }
    >
      <label>
        Amount (INR)
        <input name="amount" type="number" required min={1} max={1000000} defaultValue={settings.passFeeInr} className={field} />
      </label>
      <label>
        Duration (days)
        <input
          name="duration"
          type="number"
          required
          min={1}
          max={365}
          step={1}
          defaultValue={durationDays}
          className={field}
        />
      </label>
    </SaveForm>
  );
}

export function AgentPlans({ plans, types, onSave, onNotify }) {
  const [active, setActive] = useState('visa');
  const membershipPlans = plans.filter(({ agentType }) => agentType !== 'visa_verifier');
  const plan = membershipPlans.find(({ agentType }) => agentType === active) || membershipPlans[0];
  if (!plan) return <p className={card}>No agent plans available.</p>;
  return (
    <div className="space-y-3">
      <nav aria-label="Agent plan categories" className="flex gap-1 overflow-x-auto rounded-xl border border-[#e3ebf7] bg-white p-1.5">
        {membershipPlans.map(({ agentType, displayName }) => (
          <button key={agentType} type="button" aria-pressed={plan.agentType === agentType} onClick={() => setActive(agentType)}
            className="min-h-9 shrink-0 cursor-pointer rounded-lg px-2.5 text-xs font-semibold text-[#344e70] hover:bg-[#edf4ff] aria-pressed:bg-[#0847BA] aria-pressed:text-white sm:text-sm">{types[agentType]?.label || displayName}</button>
        ))}
      </nav>
      <div className="grid gap-2.5 lg:grid-cols-3">
        {(plan.terms || []).map((term) => (
          <SaveForm key={`${plan.agentType}:${term.id}:${term.feeInr}:${term.durationDays}`} title={term.label}
            description={`${types[plan.agentType]?.label || plan.displayName} membership`} onNotify={onNotify}
            onSave={(data) => onSave(plan.agentType, term.id, { feeInr: Number(data.get('amount')), durationDays: Number(data.get('duration')) })}>
            <label>Amount (INR)<input aria-label={`${term.label} amount (INR)`} name="amount" type="number" required min={1} max={1000000} defaultValue={term.feeInr} className={field} /></label>
            <label>Duration (days)<input aria-label={`${term.label} duration (days)`} name="duration" type="number" required min={1} max={3650} defaultValue={term.durationDays} className={field} /></label>
          </SaveForm>
        ))}
      </div>
      <p className="text-sm text-[#52647b]">Changes apply to future checkouts. Paid terms keep their original expiry.</p>
    </div>
  );
}

function SecretField({ label, name, value }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <div className="relative">
        <input id={name} type={visible ? 'text' : 'password'} name={name} defaultValue={value} autoComplete="new-password" className={`${field} pr-12`} />
        <button type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label}`} aria-pressed={visible} onClick={() => setVisible(!visible)}
          className="absolute top-1 right-1 grid size-11 cursor-pointer place-items-center rounded-lg text-[#0847BA] hover:bg-[#edf4ff] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0847BA]">
          {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        </button>
      </div>
    </div>
  );
}

export function PaymentSettings({ onRead, onSave, onNotify }) {
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [demo, setDemo] = useState(isDemoCheckoutEnabled);
  useEffect(() => {
    let mounted = true;
    onRead().then((value) => { if (mounted) setSettings(value); })
      .catch((failure) => { if (mounted) setError(failure.message); });
    return () => { mounted = false; };
  }, [onRead]);
  if (!settings) return <p className={card} role={error ? 'alert' : 'status'}>{error || 'Loading payment settings…'}</p>;
  return (
    <div className="space-y-4">
      {import.meta.env.DEV && (
        <section className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-[#142a49]">Local demo checkout</h2>
              <p className="mt-1 text-sm text-[#52647b]">
                {settings.demoAvailable
                  ? 'Simulate payments locally. Access (pass / membership / review) is activated without Razorpay.'
                  : 'Demo checkout needs the API on 127.0.0.1 in development. Restart npm run dev if this stays unavailable.'}
              </p>
            </div>
            <label className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dce7f6] bg-[#f4f8ff] px-3 text-sm font-semibold text-[#0847BA] ${settings.demoAvailable ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}>
              <input
                type="checkbox"
                disabled={!settings.demoAvailable}
                checked={Boolean(settings.demoAvailable && demo)}
                onChange={(event) => {
                  setDemoCheckoutEnabled(event.target.checked);
                  setDemo(event.target.checked);
                }}
              />
              Enable demo in this browser
            </label>
          </div>
        </section>
      )}
    <SaveForm key={revision} title="Razorpay" icon={KeyRound}
      description={settings.configured ? 'Gateway credentials configured.' : 'Paste Razorpay Test keys (rzp_test_…) for real Checkout, or use Local demo checkout above.'}
      onNotify={onNotify} onSave={async (data) => {
        const saved = await onSave(Object.fromEntries(data));
        setSettings(saved);
        setRevision((value) => value + 1);
        if (saved.configured && saved.verifiedWithRazorpay === false) {
          onNotify('Test keys saved locally. Razorpay live verify was skipped — use demo checkout or check network.', 'info');
        }
      }}>
      <label className="sm:col-span-2">Key ID<input name="keyId" type="text" defaultValue={settings.keyId} autoComplete="off" className={field} placeholder="rzp_test_…" /></label>
      <SecretField label="Key Secret" name="keySecret" value={settings.keySecret} />
      <SecretField label="Webhook Secret" name="webhookSecret" value={settings.webhookSecret} />
      <div className="space-y-1 text-xs text-[#52647b] sm:col-span-2">
        <p className="font-semibold">{settings.webhookConfigured ? 'Webhook secret configured' : 'Webhook secret can be added separately'}</p>
        <p>On localhost, Test keys can be saved even if Razorpay verify is unreachable. Live keys always require a successful verify.</p>
        <p className="break-all font-mono">{window.location.origin}/api/payments/razorpay/webhook</p>
      </div>
    </SaveForm>
    </div>
  );
}

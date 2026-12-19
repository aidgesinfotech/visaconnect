import { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import { notificationsSupported, registerAgentPushSubscription } from '../../utils/chatSocket';

export default function AgentPushGate({ token, onEnabled, onNotify }) {
  const [busy, setBusy] = useState(false);
  const supported = notificationsSupported();

  useEffect(() => {
    if (!supported) onEnabled?.();
  }, [supported, onEnabled]);

  const enable = async () => {
    setBusy(true);
    try {
      await registerAgentPushSubscription(token);
      onNotify?.('Chrome notifications enabled.', 'success');
      onEnabled?.();
    } catch (error) {
      onNotify?.(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!supported) return null;

  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="max-w-md rounded-2xl border border-[#d8e5f7] bg-white p-8 text-center shadow-sm">
        <BellRing className="mx-auto size-10 text-[#0847BA]" />
        <h1 className="mt-3 text-xl font-semibold text-[#142a49]">Enable Chrome notifications</h1>
        <p className="mt-2 text-sm text-[#5d6270]">
          Turn on browser notifications so you never miss a customer chat when you are away from this tab. This is required before opening your workspace.
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={enable}
          className="btn-brand-blue mt-5 inline-flex cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {busy ? 'Enabling…' : 'Allow notifications'}
        </button>
      </div>
    </div>
  );
}

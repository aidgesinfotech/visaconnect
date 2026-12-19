let checkoutScript;
const inFlight = new Map();
const demoKey = 'visaigo_local_demo_checkout';

export function isDemoCheckoutEnabled() {
  if (!import.meta.env.DEV) return false;
  const stored = localStorage.getItem(demoKey);
  // Default ON in local development so payments work without Razorpay keys.
  return stored !== 'false';
}

export function setDemoCheckoutEnabled(enabled) {
  localStorage.setItem(demoKey, enabled ? 'true' : 'false');
}

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve();
  checkoutScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => {
      script.remove();
      checkoutScript = undefined;
      reject(new Error('Could not load Razorpay Checkout.'));
    };
    document.head.append(script);
  });
  return checkoutScript;
}

export function openCheckout(request, purpose, owner, payload) {
  const key = `visaigo-payment-${purpose}-${owner}`;
  const existing = inFlight.get(key);
  if (existing) return existing;
  const operation = pay(request, purpose, key, payload).finally(() => inFlight.delete(key));
  inFlight.set(key, operation);
  return operation;
}

async function pay(request, purpose, key, payload) {
  const confirm = async (proof) => {
    const result = await request(`/api/checkout/${purpose}/confirm`, proof);
    sessionStorage.removeItem(key);
    return result;
  };
  const demo = isDemoCheckoutEnabled();
  const pending = demo ? null : sessionStorage.getItem(key);
  if (pending) return confirm(JSON.parse(pending));

  if (!demo) await loadCheckout();
  const order = await request(`/api/checkout/${purpose}/order`, { ...payload, demo });
  if (order.demo === true) {
    const amount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: order.currency }).format(order.amount / 100);
    if (!window.confirm(`Local demo checkout\n\nSimulate a payment of ${amount}?\n\nNo real charge. Access will be activated on this local app.`)) {
      throw new Error('Demo checkout cancelled.');
    }
    return { demo: true, id: order.id };
  }
  const proof = await new Promise((resolve, reject) => {
    const checkout = new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'VISAIGO',
      theme: { color: '#0847BA' },
      handler: (payment) => resolve({ id: order.id, paymentId: payment.razorpay_payment_id, signature: payment.razorpay_signature }),
      modal: { ondismiss: () => reject(new Error('Checkout closed.')) },
    });
    checkout.open();
  });
  sessionStorage.setItem(key, JSON.stringify(proof));
  return confirm(proof);
}

import { createDecipheriv, createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import express from 'express';
import { pool } from './db.js';
import { env } from './env.js';
import { requireAdmin } from './middleware/adminSession.js';
import { requireRole } from './middleware/auth.js';
import { serializeVisaReview } from './visaVerification.js';
import { agentMembershipTerms } from '../shared/agentMembershipTerms.js';
import { visaReviewFeeInr } from '../shared/visaReview.js';

const hour = 3600000;
const membershipTypes = ['visa', 'student_loan', 'passport', 'flight_ticket', 'legal_advisor'];
const validDuration = (value, max) => Number.isSafeInteger(value) && value >= 1 && value <= max;
const roles = { pass: 'customer', membership: 'agent', verification: 'customer' };
const validFee = (fee) => Number.isSafeInteger(fee) && fee >= 1 && fee <= 1000000;

function isLoopbackHost(value) {
  if (!value) return false;
  const host = String(value).trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/^::ffff:/, '');
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

/** Local Vite proxy may set X-Forwarded-*; allow demo when every hop is still loopback. */
function allowsDemoCheckout(req) {
  if (env.isProd) return false;
  if (!isLoopbackHost(req.hostname) || !isLoopbackHost(req.socket.remoteAddress)) return false;
  const forwarded = [req.get('x-forwarded-for'), req.get('forwarded')]
    .filter(Boolean)
    .flatMap((value) => String(value).split(','))
    .map((part) => part.trim().replace(/^for=/i, '').replace(/^\[|\]$/g, '').replace(/:\d+$/, ''))
    .filter(Boolean);
  return forwarded.every(isLoopbackHost);
}

async function ensureBillingColumn(table, name, definition) {
  const [[column]] = await pool.query(`SHOW COLUMNS FROM ${table} LIKE ?`, [name]);
  if (column) return;
  try {
    await pool.query(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`);
  } catch (error) {
    if (error.code !== 'ER_DUP_FIELDNAME') throw error;
  }
}

export async function initBilling() {
  await pool.query(`CREATE TABLE IF NOT EXISTS billing_settings (
    id TINYINT PRIMARY KEY, pass_fee INT DEFAULT 99, monthly_fee INT DEFAULT 3000,
    key_id VARCHAR(100), secret TEXT
  ) ENGINE=InnoDB`);
  await pool.query('INSERT IGNORE INTO billing_settings (id) VALUES (1)');
  await ensureBillingColumn('billing_settings', 'pass_hours', 'INT UNSIGNED NOT NULL DEFAULT 24');
  // Normalize legacy hour values to whole days (1 day = 24 hours).
  await pool.query(
    `UPDATE billing_settings
     SET pass_hours = GREATEST(24, ROUND(pass_hours / 24) * 24)
     WHERE id = 1 AND (pass_hours % 24) <> 0`,
  );
  await ensureBillingColumn('billing_settings', 'key_secret', 'VARCHAR(255) NULL');
  await ensureBillingColumn('billing_settings', 'webhook_secret', 'VARCHAR(255) NULL');
  await ensureBillingColumn('agents', 'verification_fee_inr', 'INT UNSIGNED NOT NULL DEFAULT 49');
  await ensureBillingColumn('visa_verification_applications', 'report', 'MEDIUMBLOB NULL');
  await ensureBillingColumn('visa_verification_applications', 'report_mime', 'VARCHAR(32) NULL');
  await ensureBillingColumn('agent_plans', 'duration_days', 'INT UNSIGNED NOT NULL DEFAULT 30');
  await pool.query(`CREATE TABLE IF NOT EXISTS agent_plan_terms (
    agent_type VARCHAR(30) NOT NULL, term VARCHAR(20) NOT NULL, fee_inr INT UNSIGNED NOT NULL,
    duration_days INT UNSIGNED NOT NULL, PRIMARY KEY (agent_type, term)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
  for (const term of agentMembershipTerms) {
    await pool.query(`INSERT IGNORE INTO agent_plan_terms (agent_type, term, fee_inr, duration_days)
      SELECT agent_type, ?, LEAST(monthly_fee_inr * ?, 1000000), COALESCE(?, duration_days)
      FROM agent_plans WHERE agent_type IN (?)`,
    [term.id, term.months, term.id === 'monthly' ? null : term.days, membershipTypes]);
  }
  await pool.query(`CREATE TABLE IF NOT EXISTS checkout_orders (
    id CHAR(36) PRIMARY KEY, gateway_order VARCHAR(80) NOT NULL UNIQUE,
    payment_id VARCHAR(80) UNIQUE, key_id VARCHAR(100) NOT NULL, owner_id VARCHAR(64) NOT NULL,
    purpose VARCHAR(20) NOT NULL, amount INT NOT NULL, country_id VARCHAR(80),
    agent_id VARCHAR(64), details TEXT, document MEDIUMBLOB,
    fulfilled_at TIMESTAMP NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB`);
  await ensureBillingColumn('checkout_orders', 'duration_hours', 'INT UNSIGNED NULL');
  await ensureBillingColumn('checkout_orders', 'plan_type', 'VARCHAR(30) NULL');
  await ensureBillingColumn('checkout_orders', 'plan_term', 'VARCHAR(20) NULL');
  await ensureBillingColumn('checkout_orders', 'period_start_ms', 'BIGINT UNSIGNED NULL');
  await ensureBillingColumn('checkout_orders', 'period_end_ms', 'BIGINT UNSIGNED NULL');
}

function encryptionKey() {
  const key = env.paymentConfigKey;
  return key?.length >= 32 ? createHash('sha256').update(key).digest() : null;
}

function credentials(row) {
  if (!row.key_id) {
    const id = env.razorpayKeyId;
    const secret = env.razorpayKeySecret;
    return id && secret ? { id, secret } : null;
  }
  if (row.key_secret) return { id: row.key_id, secret: row.key_secret };
  const key = encryptionKey();
  if (!key || !row.secret) return null;
  const bytes = Buffer.from(row.secret, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return { id: row.key_id, secret: Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8') };
}

async function settings() {
  const [[row]] = await pool.query('SELECT * FROM billing_settings WHERE id = 1');
  return row;
}

function passDaysFromHours(hours) {
  return Math.max(1, Math.round(Number(hours || 24) / 24));
}

function hoursFromPassDays(days) {
  return Math.max(1, Math.min(365, Math.round(Number(days) || 1))) * 24;
}

export async function getBilling() {
  const row = await settings();
  const passDays = passDaysFromHours(row.pass_hours);
  return { passFeeInr: row.pass_fee, passDays };
}

function paymentSettings(row) {
  const config = credentials(row);
  return {
    keyId: config?.id || '',
    keySecret: row.key_id ? config?.secret || '' : '',
    webhookSecret: row.webhook_secret || '',
    configured: Boolean(config),
    webhookConfigured: Boolean(row.webhook_secret || env.razorpayWebhookSecret),
  };
}

async function gateway(config, path, body) {
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Basic ${Buffer.from(`${config.id}:${config.secret}`).toString('base64')}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    throw Object.assign(new Error(`Razorpay request failed (${response.status}).`), { gatewayStatus: response.status });
  }
  return response.json();
}

async function saveCustomerPlan(req, res) {
  const { passFeeInr, passDays, passHours } = req.body || {};
  const days = Number.isFinite(Number(passDays))
    ? Math.round(Number(passDays))
    : passDaysFromHours(passHours);
  if (!validFee(passFeeInr) || !validDuration(days, 365)) {
    return res.status(400).json({ error: 'Enter a whole-rupee price and a duration of 1 to 365 days.' });
  }
  await pool.query('UPDATE billing_settings SET pass_fee = ?, pass_hours = ? WHERE id = 1', [
    passFeeInr,
    hoursFromPassDays(days),
  ]);
  res.json(await getBilling());
}

async function savePaymentSettings(req, res) {
  const fields = [req.body?.keyId, req.body?.keySecret, req.body?.webhookSecret];
  if (fields.some((value) => typeof value !== 'string' || value.length > 255)) {
    return res.status(400).json({ error: 'Check the Razorpay credentials and webhook secret.' });
  }
  const [keyId, keySecret, webhookSecret] = fields.map((value) => value.trim());
  const row = await settings();
  const current = credentials(row);
  const secret = keySecret || (keyId === current?.id ? current.secret : '');
  let verifiedWithRazorpay = false;
  if (keyId || secret) {
    if (!/^rzp_(test|live)_[A-Za-z0-9]{6,80}$/.test(keyId) || !secret) {
      return res.status(400).json({ error: 'Enter the matching Razorpay Key ID and Key Secret.' });
    }
    if (keyId !== current?.id || secret !== current?.secret) {
      try {
        await gateway({ id: keyId, secret }, 'orders?count=1');
        verifiedWithRazorpay = true;
      } catch (error) {
        const localTestSave = !env.isProd && keyId.startsWith('rzp_test_') && allowsDemoCheckout(req);
        if (error.gatewayStatus === 401) {
          return res.status(422).json({ error: 'Razorpay rejected this Key ID and Key Secret. Paste a matching pair generated together in the same Razorpay mode.' });
        }
        if (error.gatewayStatus === 403) {
          return res.status(422).json({ error: 'Razorpay denied access to Orders for this key. Check the key permissions or generate a new pair.' });
        }
        if (error.gatewayStatus === 429) {
          return res.status(503).json({ error: 'Razorpay is rate-limiting requests. Wait a moment and try again.' });
        }
        if (!localTestSave) {
          console.error('Razorpay settings verification failed:', error.gatewayStatus || error.cause?.code || error.name);
          return res.status(502).json({ error: 'The server could not verify the key with Razorpay. Check the connection and try again.' });
        }
        console.warn('Saving Razorpay test keys without live verification (local demo):', error.gatewayStatus || error.cause?.code || error.message);
      }
    } else {
      verifiedWithRazorpay = true;
    }
    if (keySecret || row.key_id || keyId) {
      await pool.query('UPDATE billing_settings SET key_id = ?, key_secret = ?, secret = NULL WHERE id = 1', [keyId, secret]);
    }
  }
  await pool.query('UPDATE billing_settings SET webhook_secret = ? WHERE id = 1', [webhookSecret || null]);
  res.json({
    ...paymentSettings(await settings()),
    demoAvailable: allowsDemoCheckout(req),
    ...(keyId || keySecret ? { verifiedWithRazorpay } : {}),
  });
}

function legacyMembershipEnd(start) {
  const date = new Date(start);
  const dayOfMonth = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + 1);
  const end = new Date(date);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(dayOfMonth, end.getUTCDate()));
  return date.getTime();
}

async function fulfill(id, paymentId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[order]] = await conn.query('SELECT * FROM checkout_orders WHERE id = ? FOR UPDATE', [id]);
    if (!order.fulfilled_at) {
      let starts = null;
      let ends = null;
      if (order.purpose === 'pass') {
        const now = Date.now();
        starts = now;
        ends = now + (order.duration_hours || 24) * hour;
        await conn.query(`INSERT INTO customer_country_passes
          (id, customer_id, country_id, amount_paid, payment_ref, purchased_at_ms, expires_at_ms) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, order.owner_id, order.country_id, order.amount, paymentId, now, ends]);
        await conn.query('UPDATE customers SET selected_country_id = ? WHERE id = ?', [order.country_id, order.owner_id]);
      } else if (order.purpose === 'membership') {
        const [[agent]] = await conn.query('SELECT subscription_expires_at FROM agents WHERE id = ? FOR UPDATE', [order.owner_id]);
        if (!agent) throw new Error('Agent account is unavailable.');
        starts = Math.max(Date.now(), Date.parse(agent.subscription_expires_at) || 0);
        ends = order.duration_hours ? starts + order.duration_hours * hour : legacyMembershipEnd(starts);
        const termLabel = agentMembershipTerms.find(({ id }) => id === order.plan_term)?.label;
        await conn.query(`UPDATE agents SET subscription_plan = ?, subscription_status = 'active',
          subscription_fee_inr = ?, subscription_expires_at = ? WHERE id = ?`, [termLabel ? `${termLabel} membership` : 'Partner membership', order.amount, new Date(ends).toISOString(), order.owner_id]);
      } else {
        await conn.query(`INSERT INTO visa_verification_applications (id, customer_id, agent_id, country_id, details, document, amount_paid)
          VALUES (?, ?, ?, ?, ?, ?, ?)`, [id, order.owner_id, order.agent_id, order.country_id, order.details, order.document, order.amount]);
      }
      await conn.query('UPDATE checkout_orders SET payment_id = ?, fulfilled_at = CURRENT_TIMESTAMP, period_start_ms = ?, period_end_ms = ?, details = NULL, document = NULL WHERE id = ?', [paymentId, starts, ends, id]);
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

function matchesOrder(order, payment) {
  return payment?.order_id === order.gateway_order && payment.currency === 'INR'
    && payment.amount === order.amount * 100;
}

export function registerPaymentWebhook(app) {
  app.post('/api/payments/razorpay/webhook', express.raw({ type: 'application/json', limit: '256kb' }), async (req, res) => {
    const key = (await settings()).webhook_secret || env.razorpayWebhookSecret;
    const signature = req.get('X-Razorpay-Signature') || '';
    if (!key || !Buffer.isBuffer(req.body) || !/^[a-f0-9]{64}$/i.test(signature)) return res.sendStatus(401);
    const expected = createHmac('sha256', key).update(req.body).digest();
    if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return res.sendStatus(401);
    let event;
    try {
      event = JSON.parse(req.body.toString());
    } catch {
      return res.sendStatus(400);
    }
    if (event.event !== 'payment.captured') return res.sendStatus(204);
    const payment = event.payload?.payment?.entity;
    if (!payment?.order_id) return res.sendStatus(400);
    const [[order]] = await pool.query('SELECT * FROM checkout_orders WHERE gateway_order = ?', [payment.order_id]);
    if (!order) return res.sendStatus(204);
    if (!matchesOrder(order, payment) || payment.status !== 'captured' || typeof payment.id !== 'string') return res.sendStatus(400);
    await fulfill(order.id, payment.id);
    res.sendStatus(204);
  });
}

export async function expireMemberships() {
  await pool.query(`UPDATE agents SET subscription_status = 'inactive'
    WHERE agent_type <> 'visa_verifier' AND subscription_status = 'active'
      AND (subscription_expires_at = '' OR subscription_expires_at <= ?)`, [new Date().toISOString()]);
}

export function registerBillingRoutes(app) {
  app.put('/api/admin/billing', requireAdmin, saveCustomerPlan);
  app.get('/api/admin/payment-settings', requireAdmin, async (req, res) => {
    res.json({ ...paymentSettings(await settings()), demoAvailable: allowsDemoCheckout(req) });
  });
  app.put('/api/admin/payment-settings', requireAdmin, savePaymentSettings);
  app.put(['/api/admin/agent-plans/:type/:term', '/api/admin/agent-plans/:type'], requireAdmin, async (req, res) => {
    const { type, term = 'monthly' } = req.params;
    const { feeInr, durationDays } = req.body || {};
    if (!membershipTypes.includes(type) || !agentMembershipTerms.some(({ id }) => id === term)
      || !validFee(feeInr) || !validDuration(durationDays, 3650)) {
      return res.status(400).json({ error: 'Choose a membership term and enter a whole-rupee price and a duration of 1 to 3,650 days.' });
    }
    const [updated] = await pool.query('UPDATE agent_plan_terms SET fee_inr = ?, duration_days = ? WHERE agent_type = ? AND term = ?', [feeInr, durationDays, type, term]);
    if (!updated.affectedRows) return res.status(404).json({ error: 'This membership term is unavailable.' });
    res.json({ ok: true });
  });
  app.get('/api/admin/agents/:id/subscription', requireAdmin, async (req, res) => {
    const [rows] = await pool.query(`SELECT payment_id, amount, key_id, fulfilled_at, duration_hours, plan_type, plan_term,
      period_start_ms, period_end_ms FROM checkout_orders WHERE owner_id = ? AND purpose = 'membership'
      AND fulfilled_at IS NOT NULL ORDER BY fulfilled_at DESC, id DESC`, [req.params.id]);
    res.json({ payments: rows });
  });
  for (const [purpose, role] of Object.entries(roles)) {
    app.post(`/api/checkout/${purpose}/order`, requireRole(role), async (req, res) => {
      const {
        countryId,
        agentId,
        document,
        expectedAmount,
        expectedDurationDays,
        expectedDurationHours,
        membershipTerm = 'monthly',
        demo,
      } = req.body || {};
      if (demo === true && !allowsDemoCheckout(req)) {
        return res.status(403).json({ error: 'Demo checkout is available only on localhost in development.' });
      }
      const row = await settings();
      const config = demo === true ? null : credentials(row);
      if (demo !== true && !config) return res.status(503).json({ error: 'Payments are currently unavailable.' });
      if (demo !== true) await expireMemberships();
      let amount = row.pass_fee;
      const passDays = purpose === 'pass' ? passDaysFromHours(row.pass_hours) : null;
      let durationHours = purpose === 'pass' ? hoursFromPassDays(passDays) : null;
      let planType = null;
      let planTerm = null;
      let pdf = null;
      let reviewDetails = null;
      if (purpose === 'membership') {
        const [[agent]] = await pool.query('SELECT agent_type FROM agents WHERE id = ?', [req.auth.id]);
        if (!agent || agent.agent_type === 'visa_verifier') return res.status(400).json({ error: 'This account does not use a monthly membership.' });
        if (!agentMembershipTerms.some(({ id }) => id === membershipTerm)) return res.status(400).json({ error: 'Choose a valid membership term.' });
        const [[plan]] = await pool.query('SELECT fee_inr, duration_days FROM agent_plan_terms WHERE agent_type = ? AND term = ?', [agent.agent_type, membershipTerm]);
        if (!plan) return res.status(409).json({ error: 'This membership plan is unavailable.' });
        amount = plan.fee_inr;
        durationHours = plan.duration_days * 24;
        planType = agent.agent_type;
        planTerm = membershipTerm;
      } else {
        if (typeof countryId !== 'string' || countryId.length > 80) return res.status(400).json({ error: 'Select a valid destination.' });
        const [[country]] = await pool.query('SELECT id FROM countries WHERE id = ?', [countryId]);
        if (!country) return res.status(400).json({ error: 'Select a valid destination.' });
        const [[customer]] = await pool.query('SELECT id FROM customers WHERE id = ?', [req.auth.id]);
        if (!customer) return res.status(401).json({ error: 'Customer account is unavailable.' });
      }
      if (purpose === 'pass') {
        const [[available]] = await pool.query(`SELECT id FROM agents WHERE agent_type = 'visa' AND subscription_status = 'active'
          AND subscription_expires_at > ? AND JSON_UNQUOTE(JSON_EXTRACT(countries, '$[0]')) = ? LIMIT 1`, [new Date().toISOString(), countryId]);
        if (!available) return res.status(409).json({ error: 'This destination has no active visa consultants.' });
        if (demo !== true) {
          const [[pass]] = await pool.query('SELECT id FROM customer_country_passes WHERE customer_id = ? AND country_id = ? AND expires_at_ms > ? LIMIT 1', [req.auth.id, countryId, Date.now()]);
          if (pass) return res.status(409).json({ error: 'Your pass for this destination is already active.' });
        }
      } else if (purpose === 'verification') {
        reviewDetails = serializeVisaReview(req.body || {});
        if (typeof agentId !== 'string' || agentId.length > 64 || !reviewDetails) {
          return res.status(400).json({ error: 'Select the visa type and application stage, and describe what you want reviewed.' });
        }
        const [[agent]] = await pool.query("SELECT id FROM agents WHERE id = ? AND agent_type = 'visa_verifier'", [agentId]);
        if (!agent) return res.status(400).json({ error: 'Visa verifier is unavailable.' });
        amount = visaReviewFeeInr;
        if (document) {
          if (typeof document !== 'string' || document.length > 4 * 1024 * 1024) return res.status(400).json({ error: 'Attach a PDF up to 3 MB.' });
          pdf = Buffer.from(document, 'base64');
          if (pdf.subarray(0, 5).toString() !== '%PDF-' || pdf.length > 3 * 1024 * 1024) return res.status(400).json({ error: 'Attach a PDF up to 3 MB.' });
        }
      }
      const durationMismatch =
        purpose === 'pass'
          ? Number(expectedDurationDays) !== passDays
            && Number(expectedDurationHours) !== durationHours
          : durationHours !== null && Number(expectedDurationHours) !== durationHours;
      if (!validFee(amount) || expectedAmount !== amount || durationMismatch) {
        return res.status(409).json({ error: 'The fee has changed. Refresh before paying.' });
      }
      const id = randomUUID();
      if (demo === true) {
        const short = id.replace(/-/g, '').slice(0, 14);
        const paymentId = `demo_${short}`;
        const gatewayOrder = `order_demo_${short}`;
        try {
          await pool.query(`INSERT INTO checkout_orders (id, gateway_order, key_id, owner_id, purpose, amount, country_id, agent_id, details, document, duration_hours, plan_type, plan_term)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
            id, gatewayOrder, 'rzp_demo_local', req.auth.id, purpose, amount, countryId ?? null, agentId ?? null,
            reviewDetails, pdf, durationHours, planType, planTerm,
          ]);
          await fulfill(id, paymentId);
          return res.json({ demo: true, id, amount: amount * 100, currency: 'INR' });
        } catch (error) {
          console.error('Demo checkout failed:', error.message);
          return res.status(500).json({ error: 'Could not complete demo checkout. Please try again.' });
        }
      }
      try {
        const order = await gateway(config, 'orders', { amount: amount * 100, currency: 'INR', receipt: id });
        await pool.query(`INSERT INTO checkout_orders (id, gateway_order, key_id, owner_id, purpose, amount, country_id, agent_id, details, document, duration_hours, plan_type, plan_term)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
          id, order.id, config.id, req.auth.id, purpose, amount, countryId ?? null, agentId ?? null,
          reviewDetails, pdf, durationHours, planType, planTerm,
        ]);
        res.status(201).json({ id, orderId: order.id, keyId: config.id, amount: amount * 100, currency: 'INR' });
      } catch (error) {
        console.error('Checkout order failed:', error.message);
        res.status(502).json({ error: 'Could not start checkout. Please try again.' });
      }
    });

    app.post(`/api/checkout/${purpose}/confirm`, requireRole(role), async (req, res) => {
      const { id, paymentId, signature } = req.body || {};
      if (typeof id !== 'string' || typeof paymentId !== 'string' || typeof signature !== 'string'
        || !/^pay_[A-Za-z0-9]{1,76}$/.test(paymentId) || !/^[a-f0-9]{64}$/i.test(signature)) {
        return res.status(400).json({ error: 'Invalid payment confirmation.' });
      }
      const [[order]] = await pool.query('SELECT * FROM checkout_orders WHERE id = ? AND owner_id = ? AND purpose = ?', [id, req.auth.id, purpose]);
      if (!order) return res.status(404).json({ error: 'Order not found.' });
      if (order.fulfilled_at) return order.payment_id === paymentId ? res.json({ id }) : res.status(409).json({ error: 'Order was already completed.' });
      const config = credentials(await settings());
      if (!config || config.id !== order.key_id) return res.status(503).json({ error: 'This payment needs support. Keep your payment reference.' });
      const expected = createHmac('sha256', config.secret).update(`${order.gateway_order}|${paymentId}`).digest();
      if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return res.status(400).json({ error: 'Payment signature did not match.' });
      try {
        const payment = await gateway(config, `payments/${paymentId}`);
        if (!matchesOrder(order, payment)) {
          return res.status(409).json({ error: 'Payment does not match this order.' });
        }
        if (payment.status !== 'captured') return res.status(409).json({ error: 'Payment capture is pending. Retry confirmation shortly.' });
        await fulfill(order.id, paymentId);
        res.json({ id });
      } catch (error) {
        console.error('Payment confirmation failed:', error.message);
        res.status(502).json({ error: 'Could not verify payment. Retry confirmation before paying again.' });
      }
    });
  }
}

/**
 * Passport auto-verify via ID Analyzer (credentials from Admin → Visa Verify API).
 * Docs: https://developer.idanalyzer.com/help/id-analyzer-api-v2
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { getVisaVerifyCredentials } from './visaVerifySettings.js';

const WEBHOOK_MAX_SKEW_SEC = 300;

export async function isPassportProviderConfigured() {
  const creds = await getVisaVerifyCredentials();
  return creds.ready;
}

function pickField(data, ...keys) {
  if (!data || typeof data !== 'object') return '';
  for (const key of keys) {
    const value = data[key];
    if (value == null) continue;
    const text = String(Array.isArray(value) ? value[0] : value).trim();
    if (text) return text;
  }
  return '';
}

export function normalizeDecision(payload) {
  const raw =
    payload?.decision?.decision ||
    payload?.decision ||
    payload?.result ||
    payload?.success;
  if (typeof raw === 'boolean') return raw ? 'accept' : 'reject';
  const text = String(raw || '').toLowerCase();
  if (['accept', 'accepted', 'approve', 'approved', 'pass', 'passed', 'success', 'ok'].includes(text)) {
    return 'accept';
  }
  if (['reject', 'rejected', 'fail', 'failed', 'deny', 'denied'].includes(text)) {
    return 'reject';
  }
  if (['review', 'manual', 'pending'].includes(text)) return 'review';
  if (payload?.data?.documentNumber || payload?.data?.document_number) return 'accept';
  return 'review';
}

export function extractPassportFields(payload) {
  const data = payload?.data || payload?.result?.data || {};
  const fullName =
    pickField(data, 'fullName', 'fullname', 'name') ||
    [pickField(data, 'firstName', 'first_name'), pickField(data, 'lastName', 'last_name')]
      .filter(Boolean)
      .join(' ')
      .trim();

  return {
    name: fullName,
    passportNumber: pickField(
      data,
      'documentNumber',
      'document_number',
      'passportNumber',
      'passport_number',
    ).toUpperCase(),
    nationality: pickField(data, 'nationality', 'nationality_full', 'nationalityFull', 'issuerOrg_full'),
    issuingCountry: pickField(data, 'issuerOrg_full', 'issuedBy', 'issuer', 'issuingCountry', 'country'),
    dob: pickField(data, 'dob', 'dateOfBirth', 'birthDate'),
    passportExpiry: pickField(data, 'expiry', 'expiryDate', 'expirationDate', 'expires'),
  };
}

async function documentToPayload(documentUrl) {
  const url = String(documentUrl || '').trim();
  if (!url) throw new Error('Passport bio-page upload is required.');
  if (!/^https?:\/\//i.test(url)) {
    throw new Error('Passport file must be a public HTTPS URL for auto-verification.');
  }

  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error(`Could not download passport file (${res.status})`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (!buf.length) throw new Error('Passport file is empty.');
    if (buf.length > 12 * 1024 * 1024) throw new Error('Passport file is too large for verification.');
    const mime = (res.headers.get('content-type') || 'application/octet-stream').split(';')[0].trim();
    const safeMime =
      mime.startsWith('image/') || mime === 'application/pdf' ? mime : 'application/octet-stream';
    return `data:${safeMime};base64,${buf.toString('base64')}`;
  } catch (err) {
    console.warn('[passport-verify] base64 fetch failed, sending URL to ID Analyzer:', err.message);
    return url;
  }
}

export async function verifyPassportWithProvider({
  documentUrl,
  verifyName,
  verifyDocumentNumber,
  verifyDob,
} = {}) {
  const creds = await getVisaVerifyCredentials();
  if (!creds.ready) {
    const err = new Error(
      'Visa Verify API is not configured. Open Admin → Visa Verify API and paste your ID Analyzer key.',
    );
    err.code = 'PROVIDER_NOT_CONFIGURED';
    throw err;
  }

  const document = await documentToPayload(documentUrl);
  const body = {
    profile: creds.profile,
    document,
    restrictType: 'P',
    verifyAge: '16-120',
    customData: `visaigo_${Date.now()}`,
  };
  if (verifyName?.trim()) body.verifyName = verifyName.trim();
  if (verifyDocumentNumber?.trim()) {
    body.verifyDocumentNumber = String(verifyDocumentNumber).trim().toUpperCase();
  }
  if (verifyDob?.trim()) body.verifyDob = verifyDob.trim();

  const response = await fetch(creds.apiUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-API-KEY': creds.apiKey,
    },
    body: JSON.stringify(body),
  });

  const rawText = await response.text();
  let payload = {};
  try {
    payload = rawText ? JSON.parse(rawText) : {};
  } catch {
    payload = { error: { message: rawText?.slice(0, 300) || 'Invalid provider response' } };
  }

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      (typeof payload?.error === 'string' ? payload.error : null) ||
      `ID Analyzer error (${response.status})`;
    const err = new Error(String(message));
    err.code = 'PROVIDER_HTTP';
    err.status = response.status;
    err.raw = payload;
    throw err;
  }

  if (payload?.error && (payload.error.code || payload.error.message) && !payload.data) {
    const err = new Error(payload.error.message || payload.error.code || 'Passport verification failed');
    err.code = payload.error.code || 'PROVIDER_ERROR';
    err.raw = payload;
    throw err;
  }

  const decision = normalizeDecision(payload);
  const fields = extractPassportFields(payload);

  return {
    decision,
    fields,
    provider: {
      name: 'idanalyzer',
      profile: creds.profile,
      transactionId: payload?.transactionId || payload?.id || null,
      warning: payload?.warning || payload?.warnings || [],
    },
    raw: payload,
  };
}

export function verifyPassportLocally({ passportNumber, uploadedFile, name } = {}) {
  const number = String(passportNumber || '').replace(/\s+/g, '').toUpperCase();
  if (!uploadedFile?.trim()) {
    const err = new Error('Upload your passport bio-page first.');
    err.code = 'MISSING_FILE';
    throw err;
  }
  if (!/^[A-Z0-9]{6,12}$/.test(number)) {
    const err = new Error('Enter a valid passport number (6–12 letters/digits).');
    err.code = 'INVALID_PASSPORT';
    throw err;
  }
  return {
    decision: 'accept',
    fields: {
      name: (name || '').trim(),
      passportNumber: number,
      nationality: '',
      issuingCountry: '',
      dob: '',
      passportExpiry: '',
    },
    provider: {
      name: 'local-demo',
      profile: 'demo',
      transactionId: null,
      warning: ['Visa Verify API not configured — local demo accept.'],
    },
    raw: { demo: true },
  };
}

export async function verifyIdAnalyzerWebhookSignature({ timestamp, signature, rawBody }) {
  const creds = await getVisaVerifyCredentials();
  const secret = creds.webhookSecret;
  if (!secret) {
    const err = new Error('Webhook signing secret is not set in Admin → Visa Verify API.');
    err.code = 'WEBHOOK_SECRET_MISSING';
    throw err;
  }

  const ts = String(timestamp || '').trim();
  const sigHeader = String(signature || '').trim();
  if (!ts || !sigHeader) {
    const err = new Error('Missing webhook signature headers.');
    err.code = 'WEBHOOK_HEADERS';
    throw err;
  }

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(ts));
  if (!Number.isFinite(age) || age > WEBHOOK_MAX_SKEW_SEC) {
    const err = new Error('Webhook timestamp is too old or invalid.');
    err.code = 'WEBHOOK_TIMESTAMP';
    throw err;
  }

  const body = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody || ''), 'utf8');
  const expected = `v1=${createHmac('sha256', secret).update(`${ts}.`).update(body).digest('hex')}`;

  const a = Buffer.from(expected);
  const b = Buffer.from(sigHeader);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    const err = new Error('Invalid webhook signature.');
    err.code = 'WEBHOOK_SIGNATURE';
    throw err;
  }
  return true;
}

export function registerIdAnalyzerWebhook(app) {
  app.post(
    '/api/webhooks/idanalyzer',
    (req, res, next) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        req.rawBody = Buffer.concat(chunks);
        try {
          req.body = req.rawBody.length ? JSON.parse(req.rawBody.toString('utf8')) : {};
        } catch {
          req.body = {};
        }
        next();
      });
      req.on('error', next);
    },
    async (req, res) => {
      try {
        await verifyIdAnalyzerWebhookSignature({
          timestamp: req.get('X-IDA-Timestamp'),
          signature: req.get('X-IDA-Signature'),
          rawBody: req.rawBody,
        });

        const event = req.body?.event || 'unknown';
        const transactionId = req.body?.transactionId || null;
        const decision = normalizeDecision(req.body);
        console.log(
          `[idanalyzer-webhook] event=${event} tx=${transactionId || '—'} decision=${decision}`,
        );
        res.status(200).json({ ok: true });
      } catch (err) {
        console.warn('[idanalyzer-webhook]', err.code || err.message);
        const status = err.code === 'WEBHOOK_SECRET_MISSING' ? 503 : 401;
        res.status(status).json({ error: err.message, code: err.code || 'WEBHOOK_FAILED' });
      }
    },
  );
}

import { env, corsOriginOption, logEnvSummary } from './env.js';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { AGENT_TYPES, pool, initDatabaseSchema, safeJsonParse } from './db.js';
import { seedDatabaseIfNeeded } from './seed.js';
import { createSession, extractToken, requireRole, revokeSession, startSessionCleanup, verifyToken } from './middleware/auth.js';
import { deleteFromFtp, uploadBufferToFtp } from './ftp.js';
import { adminRequest, endAdminSession, limitAdminLogin, requireAdmin, startAdminSession } from './middleware/adminSession.js';
import { registerBillingRoutes, registerPaymentWebhook, getBilling, initBilling, expireMemberships } from './billing.js';
import { registerVisaVerificationRoutes } from './visaVerification.js';
import { agentMembershipTerms } from '../shared/agentMembershipTerms.js';
import { visaReviewFeeInr } from '../shared/visaReview.js';
import { initAgentRequests, registerAgentRequestRoutes } from './agentRequests.js';
import { initGoogleLogin, registerGoogleLoginRoutes } from './googleLogin.js';
import { initAssistantAi, registerAssistantAiRoutes } from './assistantAi.js';
import { initAssistantChats, registerAssistantChatRoutes } from './assistantChats.js';
import { createChatHttpServer, initChat, registerChat } from './chat.js';
import { attachLiveAgentStats, initAgentReviews, registerAgentReviewRoutes, seedDemoReviewsIfNeeded } from './agentReviews.js';
import {
  isPassportProviderConfigured,
  registerIdAnalyzerWebhook,
  verifyPassportLocally,
  verifyPassportWithProvider,
} from './passportVerify.js';
import { initVisaVerifySettings, registerVisaVerifyAdminRoutes } from './visaVerifySettings.js';
import { registerAdminCustomerRoutes } from './adminCustomers.js';
import { registerAdminAgentRoutes } from './adminAgents.js';

const PORT = env.port;
const app = express();

app.use(cors({ origin: corsOriginOption(), credentials: true }));
registerPaymentWebhook(app);
registerIdAnalyzerWebhook(app);
app.use(express.json({ limit: '15mb' }));
registerVisaVerificationRoutes(app);
registerVisaVerifyAdminRoutes(app);
registerAdminCustomerRoutes(app, { mapCustomerRow, addLog });
registerAdminAgentRoutes(app);
app.use('/api/auth', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(['/api/admin', '/api/auth/admin'], adminRequest);
registerBillingRoutes(app);
registerAgentRequestRoutes(app);
registerGoogleLoginRoutes(app);
registerAssistantAiRoutes(app);
registerAssistantChatRoutes(app);
registerAgentReviewRoutes(app);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024 },
});

function mapSettingsRow(row) {
  if (!row) {
    return {
      brandName: 'VISAIGO',
      tagline: 'Fly · Travel · Settle · Thrive',
      logoUrl: '/logo.png',
      supportEmail: 'support@visaigo.com',
      supportPhone: '+91 98200 11223',
      whatsappNumber: '+919820011223',
      officeAddress: 'Bandra Kurla Complex, Mumbai · Surat · London · Toronto',
      footerDescription:
        'Global visa advisory, student loans, passport assistance, and airfare desk powered by verified specialists across 195 countries.',
      socialInstagram: 'https://instagram.com/visaigo',
      socialLinkedin: 'https://linkedin.com/company/visaigo',
      socialYoutube: 'https://youtube.com/@visaigo',
      socialFacebook: 'https://facebook.com/visaigo',
      socialX: 'https://x.com/visaigo',
    };
  }
  return {
    brandName: row.brand_name,
    tagline: row.tagline,
    logoUrl: row.logo_url,
    supportEmail: row.support_email,
    supportPhone: row.support_phone,
    whatsappNumber: row.whatsapp_number,
    officeAddress: row.office_address,
    footerDescription: row.footer_description,
    socialInstagram: row.social_instagram || '',
    socialLinkedin: row.social_linkedin || '',
    socialYoutube: row.social_youtube || '',
    socialFacebook: row.social_facebook || '',
    socialX: row.social_x || '',
  };
}

// --- Mapping Helpers ---
function mapCountryRow(row, activeVisaAgentCount = 0) {
  const isoLower = String(row.iso2 || '').toLowerCase();
  return {
    id: row.id,
    iso2: row.iso2,
    name: row.name,
    flag: row.flag,
    flagUrl: row.flag_url || (isoLower ? `/flags/${isoLower}.svg` : ''),
    region: row.region,
    city: row.city,
    tagline: row.tagline,
    summary: row.summary,
    image: row.image,
    visaCategories: safeJsonParse(row.visa_categories, []),
    avgProcessing: row.avg_processing,
    approvalRate: row.approval_rate,
    startingPrice: Number(row.starting_price || 120),
    packages: safeJsonParse(row.packages, []),
    generalRequirements: safeJsonParse(row.checklist, []),
    activeAgentCount: activeVisaAgentCount,
    hasActiveAgents: activeVisaAgentCount > 0,
  };
}

function mapCountries(countryRows, agentRows) {
  const activeCounts = new Map();
  for (const agent of agentRows) {
    if (agent.agent_type !== 'visa' || agent.subscription_status !== 'active') continue;
    const [id] = safeJsonParse(agent.countries, []);
    if (id) activeCounts.set(id, (activeCounts.get(id) || 0) + 1);
  }
  return countryRows.map((row) => mapCountryRow(row, activeCounts.get(row.id)));
}

async function getAgentPlans() {
  const [[plans], [terms]] = await Promise.all([
    pool.query('SELECT * FROM agent_plans'),
    pool.query('SELECT agent_type, term, fee_inr, duration_days FROM agent_plan_terms'),
  ]);
  return plans.map((row) => mapPlanRow(row, terms));
}

function mapPlanRow(row, termRows) {
  const terms = agentMembershipTerms.flatMap(({ id, label }) => {
    const term = termRows.find((option) => option.agent_type === row.agent_type && option.term === id);
    return term ? [{ id, label, feeInr: term.fee_inr, durationDays: term.duration_days }] : [];
  });
  const monthly = terms.find(({ id }) => id === 'monthly');
  return {
    agentType: row.agent_type,
    displayName: row.display_name,
    planTitle: row.plan_title,
    monthlyFeeInr: monthly?.feeInr ?? Number(row.monthly_fee_inr),
    durationDays: monthly?.durationDays ?? row.duration_days,
    terms,
    customerAccessType: row.customer_access_type,
    customerPassFeeInr: Number(row.customer_pass_fee_inr),
    description: row.description,
    features: safeJsonParse(row.features, []),
  };
}

function mapAgentRow(row, includePrivate = false) {
  const base = {
    id: row.id,
    agentType: row.agent_type,
    name: row.name,
    email: row.email,
    agency: row.agency,
    avatar: row.avatar || '/images/agent-1.jpg',
    whatsapp: includePrivate ? row.whatsapp : '',
    whatsappDisplay: includePrivate ? row.whatsapp_display || row.whatsapp : '',
    countries: row.agent_type === 'visa' ? safeJsonParse(row.countries, []).slice(0, 1) : [],
    experienceYears: Number(row.experience_years || 0),
    languages: safeJsonParse(row.languages, ['English']),
    bio: row.bio || '',
    licenseNumber: row.license_number || '',
    brandLogo: row.brand_logo || '',
    brandTagline: row.brand_tagline || '',
    officeAddress: row.office_address || '',
    websiteUrl: row.website_url || '',
    servicesOffered: safeJsonParse(row.services_offered, []),
    workShowcaseVideos: safeJsonParse(row.work_showcase_videos, []),
    posts: safeJsonParse(row.work_posts, []),
    verificationFeeInr: row.agent_type === 'visa_verifier' ? visaReviewFeeInr : null,
    verificationStatus: row.verification_status,
    subscriptionPlan: row.subscription_plan,
    subscriptionStatus: row.subscription_status,
    subscriptionFeeInr: Number(row.subscription_fee_inr || 0),
    subscriptionExpiresAt: row.subscription_expires_at || '',
    rating: Number(row.rating || 4.9),
    clientsHelped: Number(row.clients_helped || 0),
  };

  if (!includePrivate) return base;

  return {
    ...base,
    licenseDoc: row.license_doc || '',
    faceSelfieUrl: row.face_selfie_url || '',
    officeVideoUrl: row.office_video_url || '',
    bankAccountHolder: row.bank_account_holder || '',
    bankAccountNumber: row.bank_account_number || '',
    bankIfsc: row.bank_ifsc || '',
    bankName: row.bank_name || '',
    bankProofDoc: row.bank_proof_doc || '',
    passportNumber: row.passport_number || '',
    passportDoc: row.passport_doc || '',
    documents: safeJsonParse(row.documents, []),
  };
}

async function getCustomerPassesMap(customerId) {
  const [rows] = await pool.query(
    'SELECT * FROM customer_country_passes WHERE customer_id = ? ORDER BY purchased_at_ms DESC',
    [customerId]
  );
  const map = {};
  for (const r of rows) {
    if (!map[r.country_id] || Number(r.expires_at_ms) > map[r.country_id].expiresAt) {
      map[r.country_id] = {
        id: r.id,
        countryId: r.country_id,
        amountPaid: Number(r.amount_paid),
        paymentRef: r.payment_ref,
        purchasedAt: Number(r.purchased_at_ms),
        expiresAt: Number(r.expires_at_ms),
      };
    }
  }
  return map;
}

async function mapCustomerRow(row) {
  const passes = await getCustomerPassesMap(row.id);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    nationality: row.nationality || 'India',
    issuingCountry: row.issuing_country || 'India',
    passportNumber: row.passport_number || '',
    dob: row.dob || '',
    passportExpiry: row.passport_expiry || '',
    uploadedFile: row.uploaded_file || '',
    verificationStatus: row.verification_status,
    selectedCountryId: row.selected_country_id || null,
    savedDestinations: safeJsonParse(row.saved_destinations, []),
    submittedAt: row.submitted_at || '',
    countryPasses: passes,
  };
}

function mapLeadRow(row) {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    passportNumber: row.passport_number,
    passportVerified: Boolean(row.passport_verified),
    countryId: row.country_id,
    countryName: row.country_name,
    agentId: row.agent_id,
    agentName: row.agent_name,
    agentType: row.agent_type || 'visa',
    packageTitle: row.package_title,
    packagePrice: Number(row.package_price || 0),
    passFeePaid: Number(row.pass_fee_paid || 0),
    status: row.status,
    messagePreview: row.message_preview || '',
    createdAt: row.created_at
      ? new Date(row.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
      : 'Just now',
  };
}

async function addLog(type, title, detail, db = pool) {
  await db.query(
    'INSERT INTO activity_logs (id, type, title, detail) VALUES (?, ?, ?, ?)',
    [`log-${Date.now()}-${Math.floor(Math.random() * 999)}`, type, title, detail.slice(0, 250)]
  );
}

// --- HEALTH ---
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'connected', port: PORT });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

const requireAgentSession = requireRole('agent');

function requireAgentWorkspace(req, res, next) {
  return requireAgentSession(req, res, async () => {
    try {
      const [[agent]] = await pool.query('SELECT agent_type, subscription_status, subscription_expires_at FROM agents WHERE id = ?', [req.auth.id]);
      if (agent?.agent_type === 'visa_verifier' || (agent?.subscription_status === 'active' && Date.parse(agent.subscription_expires_at) > Date.now())) {
        return next();
      }
      res.status(403).json({ error: 'Activate your membership to access this workspace feature.' });
    } catch (error) {
      next(error);
    }
  });
}

// Media uploads
app.post('/api/upload', (req, res, next) => {
  const folder = req.query.folder;
  if (folder === 'kyc') return requireRole('customer')(req, res, next);
  if (['posts', 'videos', 'branding'].includes(folder)) return requireAgentWorkspace(req, res, next);
  return res.status(400).json({ error: 'Choose a supported upload folder.' });
}, upload.single('file'), storeMedia);
app.post('/api/admin/media', requireAdmin, upload.single('file'), storeMedia);

async function storeMedia(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const folder = req.admin ? 'branding' : req.query.folder;
    const result = await uploadBufferToFtp(req.file.buffer, req.file.originalname, String(folder));
    res.json({
      url: result.url,
      name: req.file.originalname,
      size: `${Math.max(1, Math.round(req.file.size / 1024))} KB`,
      mimetype: req.file.mimetype,
    });
  } catch (err) {
    console.error('FTP UPLOAD ERROR:', err);
    res.status(500).json({ error: 'Could not upload this file.' });
  }
}

app.get('/api/bootstrap', async (req, res) => {
  try {
    await expireMemberships();
    const [countryRows] = await pool.query('SELECT * FROM countries ORDER BY name ASC');
    const agentPlans = await getAgentPlans();
    const [agentRows] = await pool.query('SELECT * FROM agents ORDER BY created_at DESC');
    const [[settingsRow]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');

    const countries = mapCountries(countryRows, agentRows);
    const publicAgents = await attachLiveAgentStats(
      agentRows
        .filter((a) => a.agent_type === 'visa_verifier' || a.subscription_status === 'active')
        .map((a) => mapAgentRow(a, false)),
    );

    let currentCustomer = null;
    let currentAgent = null;
    let leads = [];
    let logs = [];

    res.set('Cache-Control', 'no-store');
    const auth = await verifyToken(extractToken(req));
    if (auth?.role === 'customer') {
      const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [auth.id]);
      if (cust) {
        currentCustomer = await mapCustomerRow(cust);
        const [leadRows] = await pool.query(
          'SELECT * FROM leads WHERE customer_id = ? ORDER BY created_at DESC',
          [cust.id]
        );
        leads = leadRows.map(mapLeadRow);
      }
    } else if (auth?.role === 'agent') {
      const [[ag]] = await pool.query('SELECT * FROM agents WHERE id = ?', [auth.id]);
      if (ag) {
        currentAgent = mapAgentRow(ag, true);
        if (ag.agent_type === 'visa_verifier') currentAgent.verificationStats = await getVerifierStats(ag.id);
        if (ag.agent_type !== 'visa_verifier' && ag.subscription_status === 'active') {
          const [leadRows] = await pool.query(
            'SELECT * FROM leads WHERE agent_id = ? ORDER BY created_at DESC',
            [ag.id]
          );
          leads = leadRows.map(mapLeadRow);
        }
      }
    }

    res.json({
      billing: await getBilling(),
      countries,
      agentPlans,
      agents: publicAgents,
      siteSettings: mapSettingsRow(settingsRow),
      currentCustomer,
      currentAgent,
      currentAdmin: null,
      leads,
      logs,
    });
  } catch (err) {
    console.error('BOOTSTRAP ERROR:', err);
    res.status(500).json({ error: err.message });
  }
});

// ================= CUSTOMER AUTH & ROUTES =================
app.post('/api/auth/customer/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: 'Full Name, Email, Mobile Number, and Password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const [[existing]] = await pool.query('SELECT id FROM customers WHERE email = ?', [cleanEmail]);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please Sign in.' });
    }

    const id = `cust-${Date.now()}`;
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      `INSERT INTO customers (id, name, email, phone, password_hash, verification_status, saved_destinations)
       VALUES (?, ?, ?, ?, ?, 'not_submitted', '[]')`,
      [id, name.trim(), cleanEmail, phone.trim(), hash]
    );
    await addLog('customer', 'New Customer Registered', `${name.trim()} (${cleanEmail}) awaiting verification`);

    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
    const customer = await mapCustomerRow(cust);
    const token = await createSession('customer', customer.id, extractToken(req));
    res.status(201).json({ token, customer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/customer/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    const [[cust]] = await pool.query('SELECT * FROM customers WHERE email = ?', [cleanEmail]);
    if (!cust) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password || '', cust.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const customer = await mapCustomerRow(cust);
    const token = await createSession('customer', customer.id, extractToken(req));
    res.json({ token, customer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/customer/phone', requireRole('customer'), async (req, res) => {
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  if (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{8,15}$/.test(phone.replace(/\D/g, ''))) {
    return res.status(400).json({ error: 'Enter a valid mobile number, including the country code.' });
  }
  await pool.query('UPDATE customers SET phone = ? WHERE id = ?', [phone, req.auth.id]);
  const [[customer]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
  res.set('Cache-Control', 'no-store').json({ customer: await mapCustomerRow(customer) });
});

for (const role of ['customer', 'agent']) {
  app.post(`/api/auth/${role}/logout`, async (req, res) => {
    await revokeSession(role, extractToken(req));
    res.sendStatus(204);
  });
}

app.post('/api/customer/verify-passport', requireRole('customer'), async (req, res) => {
  try {
    const {
      name,
      passportNumber,
      nationality,
      issuingCountry,
      dob,
      passportExpiry,
      uploadedFile,
    } = req.body;

    if (!String(uploadedFile || '').trim()) {
      return res.status(400).json({ error: 'Upload your passport bio-page before verification.' });
    }
    if (!String(passportNumber || '').trim()) {
      return res.status(400).json({ error: 'Enter your passport number before verification.' });
    }

    let scan;
    try {
      if (await isPassportProviderConfigured()) {
        scan = await verifyPassportWithProvider({
          documentUrl: uploadedFile,
          verifyName: name,
          verifyDocumentNumber: passportNumber,
          verifyDob: dob,
        });
      } else {
        console.warn(
          '[passport-verify] Visa Verify API not configured in admin — local demo verify.'
        );
        scan = verifyPassportLocally({ passportNumber, uploadedFile, name });
      }
    } catch (providerErr) {
      console.error('[passport-verify]', providerErr);
      return res.status(400).json({
        error: providerErr.message || 'Passport auto-verification failed.',
        code: providerErr.code || 'VERIFY_FAILED',
      });
    }

    if (scan.decision === 'reject') {
      return res.status(400).json({
        error: 'Passport could not be verified. Upload a clearer bio-page photo and try again.',
        code: 'REJECTED',
        provider: scan.provider,
      });
    }
    if (scan.decision === 'review') {
      return res.status(400).json({
        error:
          'Passport needs a clearer scan. Retake the bio-page (full page, no glare) and verify again.',
        code: 'REVIEW',
        provider: scan.provider,
      });
    }

    const merged = {
      name: (scan.fields.name || name || '').trim() || null,
      passportNumber: (scan.fields.passportNumber || passportNumber || '').toUpperCase(),
      nationality: scan.fields.nationality || nationality || 'India',
      issuingCountry: scan.fields.issuingCountry || issuingCountry || 'India',
      dob: scan.fields.dob || dob || null,
      passportExpiry: scan.fields.passportExpiry || passportExpiry || null,
      uploadedFile: uploadedFile,
    };

    const today = new Date().toISOString().slice(0, 10);
    const status = 'verified';

    await pool.query(
      `UPDATE customers SET
        name = COALESCE(?, name),
        passport_number = ?,
        nationality = ?,
        issuing_country = ?,
        dob = COALESCE(?, dob),
        passport_expiry = COALESCE(?, passport_expiry),
        uploaded_file = ?,
        verification_status = ?,
        submitted_at = ?
       WHERE id = ?`,
      [
        merged.name,
        merged.passportNumber,
        merged.nationality,
        merged.issuingCountry,
        merged.dob,
        merged.passportExpiry,
        merged.uploadedFile,
        status,
        today,
        req.auth.id,
      ]
    );
    await addLog(
      'passport',
      'Customer Auto-Verification Completed',
      `${merged.name || 'Traveler'} (${merged.passportNumber}) via ${scan.provider?.name || 'provider'}`
    );

    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
    res.json({
      customer: await mapCustomerRow(cust),
      provider: scan.provider,
      demoMode: scan.provider?.name === 'local-demo',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customer/select-country', requireRole('customer'), async (req, res) => {
  try {
    await expireMemberships();
    const { countryId } = req.body;
    const [[self]] = await pool.query('SELECT verification_status FROM customers WHERE id = ?', [req.auth.id]);
    if (!self || self.verification_status !== 'verified') {
      return res.status(403).json({
        error: 'Complete passport auto-verification before selecting a destination country.',
      });
    }
    const [[country]] = await pool.query('SELECT * FROM countries WHERE id = ?', [countryId]);
    if (!country) {
      return res.status(404).json({ error: 'Selected country not found.' });
    }

    // Strict check: Country MUST have at least 1 active verified Visa Agent
    const [agentRows] = await pool.query(
      `SELECT * FROM agents WHERE agent_type = 'visa' AND subscription_status = 'active'`
    );
    const matchingAgents = agentRows.filter((a) => safeJsonParse(a.countries, [])[0] === countryId);
    if (matchingAgents.length === 0) {
      return res.status(400).json({
        error: `${country.name} is currently locked because no verified Visa Agents cover it yet.`,
      });
    }

    await pool.query('UPDATE customers SET selected_country_id = ? WHERE id = ?', [countryId, req.auth.id]);
    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);

    res.json({ customer: await mapCustomerRow(cust) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customer/toggle-saved', requireRole('customer'), async (req, res) => {
  try {
    const { countryId } = req.body;
    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
    const current = safeJsonParse(cust.saved_destinations, []);
    const next = current.includes(countryId)
      ? current.filter((id) => id !== countryId)
      : [...current, countryId];
    await pool.query('UPDATE customers SET saved_destinations = ? WHERE id = ?', [
      JSON.stringify(next),
      req.auth.id,
    ]);
    const [[updated]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
    res.json({ customer: await mapCustomerRow(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= AGENT AUTH, 5-PART KYC, BRANDING, VIDEOS & SUBSCRIPTION =================
app.post('/api/auth/agent/login', async (req, res) => {
  try {
    await expireMemberships();
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    const [[row]] = await pool.query('SELECT * FROM agents WHERE email = ?', [cleanEmail]);
    if (!row) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password || '', row.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const agent = mapAgentRow(row, true);
    const token = await createSession('agent', agent.id, extractToken(req));
    res.json({ token, agent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function getVerifierStats(id) {
  const [[stats]] = await pool.query(`SELECT COUNT(v.id) AS received, COUNT(v.reviewed_at) AS completed,
    COALESCE(SUM(CASE WHEN LEFT(o.key_id, 8) = 'rzp_live' AND o.fulfilled_at IS NOT NULL THEN v.amount_paid ELSE 0 END), 0) AS liveFees
    FROM visa_verification_applications v LEFT JOIN checkout_orders o ON o.id = v.id WHERE v.agent_id = ?`, [id]);
  return { received: Number(stats.received), completed: Number(stats.completed), liveFees: Number(stats.liveFees) };
}

app.get('/api/agent/activity', requireRole('agent'), async (req, res) => {
  res.set('Cache-Control', 'no-store');
  await expireMemberships();
  const [[agent]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
  if (!agent) return res.status(401).json({ error: 'Agent account is unavailable.' });
  const [rows] = agent.agent_type !== 'visa_verifier' && agent.subscription_status === 'active'
    ? await pool.query('SELECT * FROM leads WHERE agent_id = ? ORDER BY created_at DESC', [agent.id])
    : [[]];
  const profile = mapAgentRow(agent, true);
  if (agent.agent_type === 'visa_verifier') profile.verificationStats = await getVerifierStats(agent.id);
  res.json({ agent: profile, leads: rows.map(mapLeadRow) });
});

app.put('/api/agent/branding', requireAgentWorkspace, async (req, res) => {
  try {
    const { agency, brandLogo, brandTagline, officeAddress, websiteUrl, bio, servicesOffered } =
      req.body;
    const [[existing]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    if (!existing) return res.status(404).json({ error: 'Agent not found.' });

    await pool.query(
      `UPDATE agents SET
        agency = ?,
        brand_logo = ?,
        brand_tagline = ?,
        office_address = ?,
        website_url = ?,
        bio = ?,
        services_offered = ?
       WHERE id = ?`,
      [
        agency ?? existing.agency,
        brandLogo ?? existing.brand_logo,
        brandTagline ?? existing.brand_tagline,
        officeAddress ?? existing.office_address,
        websiteUrl ?? existing.website_url,
        bio ?? existing.bio,
        JSON.stringify(servicesOffered ?? safeJsonParse(existing.services_offered, [])),
        req.auth.id,
      ]
    );

    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/agent/showcase-video', requireAgentWorkspace, manageShowcaseVideo);
app.put('/api/agent/showcase-video/:videoId', requireAgentWorkspace, manageShowcaseVideo);
app.delete('/api/agent/showcase-video/:videoId', requireAgentWorkspace, manageShowcaseVideo);

async function manageShowcaseVideo(req, res) {
  const { videoId } = req.params;
  const deleting = req.method === 'DELETE';
  const { title, caption = '', videoUrl, duration } = req.body || {};
  if (!deleting && (
    typeof title !== 'string' || !title.trim() || title.trim().length > 120
    || typeof caption !== 'string' || caption.trim().length > 1000
    || (duration !== undefined && (typeof duration !== 'string' || duration.length > 16))
    || (videoUrl !== undefined && (typeof videoUrl !== 'string' || videoUrl.length > 500 || !/^(https?:\/\/[^\s]+|\/(images|videos|uploads)\/[^\s]+)$/i.test(videoUrl)))
  )) return res.status(400).json({ error: 'Enter a title and valid showcase details.' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[existing]] = await conn.query('SELECT * FROM agents WHERE id = ? FOR UPDATE', [req.auth.id]);
    if (!existing) {
      await conn.rollback();
      return res.status(404).json({ error: 'Agent not found.' });
    }
    const videos = safeJsonParse(existing.work_showcase_videos, []);
    const index = videoId ? videos.findIndex((item) => item.id === videoId) : -1;
    if (videoId && index === -1) {
      await conn.rollback();
      return res.status(404).json({ error: 'Work video not found.' });
    }
    if (deleting) videos.splice(index, 1);
    else {
      const previous = videos[index];
      const video = {
        ...previous,
        id: previous?.id || randomUUID(),
        title: title.trim(),
        caption: caption.trim(),
        videoUrl: videoUrl ?? previous?.videoUrl ?? '/images/visa-consult.jpg',
        duration: duration ?? (videoUrl && videoUrl !== previous?.videoUrl ? '' : previous?.duration || ''),
      };
      if (previous) videos[index] = video;
      else videos.unshift(video);
      await addLog('agent_doc', previous ? 'Work Showcase Video Updated' : 'Work Showcase Video Added', `${existing.name}: ${video.title}`, conn);
    }
    await conn.query('UPDATE agents SET work_showcase_videos = ? WHERE id = ?', [JSON.stringify(videos), req.auth.id]);
    await conn.commit();
    res.status(videoId ? 200 : 201).json({ agent: mapAgentRow({ ...existing, work_showcase_videos: videos }, true) });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

app.post('/api/agent/posts', requireAgentWorkspace, manageAgentPost);
app.put('/api/agent/posts/:postId', requireAgentWorkspace, manageAgentPost);
app.delete('/api/agent/posts/:postId', requireAgentWorkspace, manageAgentPost);

async function manageAgentPost(req, res) {
  const { postId } = req.params;
  const deleting = req.method === 'DELETE';
  const { title, category = 'Service Update', description, mediaUrl, mediaType, highlights = '' } = req.body || {};
  const highlightText = Array.isArray(highlights) && highlights.every((value) => typeof value === 'string')
    ? highlights.join(',')
    : highlights;
  if (!deleting && (
    typeof title !== 'string' || !title.trim() || title.trim().length > 120
    || typeof description !== 'string' || !description.trim() || description.trim().length > 4000
    || typeof category !== 'string' || !category.trim() || category.length > 100
    || typeof highlightText !== 'string' || highlightText.length > 1000
    || (mediaType !== undefined && !['video', 'image'].includes(mediaType))
    || (mediaUrl !== undefined && (typeof mediaUrl !== 'string' || mediaUrl.length > 500 || !/^(https?:\/\/[^\s]+|\/(images|videos|uploads)\/[^\s]+)$/i.test(mediaUrl)))
  )) return res.status(400).json({ error: 'Enter a valid title, category and post description.' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[existing]] = await conn.query('SELECT * FROM agents WHERE id = ? FOR UPDATE', [req.auth.id]);
    if (!existing) {
      await conn.rollback();
      return res.status(404).json({ error: 'Agent not found.' });
    }
    const posts = safeJsonParse(existing.work_posts, []);
    const index = postId ? posts.findIndex((post) => post.id === postId) : -1;
    if (postId && index === -1) {
      await conn.rollback();
      return res.status(404).json({ error: 'Post not found.' });
    }
    let post;
    if (deleting) posts.splice(index, 1);
    else {
      const previous = posts[index];
      const source = mediaUrl ?? previous?.mediaUrl ?? '/images/visa-consult.jpg';
      post = {
        ...previous,
        id: previous?.id || randomUUID(),
        title: title.trim(),
        category: category.trim(),
        description: description.trim(),
        mediaUrl: source,
        mediaType: mediaType || (!mediaUrl && previous?.mediaType) || (/\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(source) ? 'video' : 'image'),
        highlights: highlightText.split(',').map((value) => value.trim()).filter(Boolean),
        publishedAt: previous?.publishedAt || new Date().toISOString().slice(0, 10),
      };
      if (previous) posts[index] = post;
      else posts.unshift(post);
      await addLog('agent_post', previous ? 'Agent Post Updated' : 'Agent Post Published', `${existing.name}: ${post.title}`, conn);
    }
    await conn.query('UPDATE agents SET work_posts = ? WHERE id = ?', [JSON.stringify(posts), req.auth.id]);
    await conn.commit();
    res.status(postId ? 200 : 201).json({ agent: mapAgentRow({ ...existing, work_posts: posts }, true), post });
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

app.post('/api/leads', async (_req, res) => {
  res.status(410).json({
    error: 'External WhatsApp connect is retired. Open in-app chat from the specialist or destination page.',
  });
});

app.patch('/api/leads/:id/status', requireAgentWorkspace, updateLeadStatus);
app.patch('/api/admin/leads/:id/status', requireAdmin, updateLeadStatus);

async function updateLeadStatus(req, res) {
  try {
    const { status } = req.body;
    const conditions = req.admin ? 'id = ?' : "id = ? AND agent_id = ? AND EXISTS (SELECT id FROM agents WHERE id = leads.agent_id AND agent_type <> 'visa_verifier')";
    const params = [status, req.params.id];
    if (!req.admin) params.push(req.auth.id);
    const [result] = await pool.query(`UPDATE leads SET status = ? WHERE ${conditions}`, params);
    if (!result.affectedRows) return res.status(404).json({ error: 'Lead not found.' });
    await addLog('crm', 'Lead Status Updated', `Lead ${req.params.id} marked as ${status}`);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// ================= ADMIN AUTH & MANAGEMENT ROUTES =================
app.post('/api/auth/admin/login', limitAdminLogin, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password || email.length > 254 || password.length > 256) {
      return res.status(400).json({ error: 'Enter a valid email address and password.' });
    }
    const [[adm]] = await pool.query('SELECT * FROM admins WHERE email = ?', [email.trim().toLowerCase()]);
    const hash = adm?.password_hash || '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
    const valid = await bcrypt.compare(password, hash);
    if (!adm || !valid) return res.status(401).json({ error: 'Invalid admin credentials.' });

    await startAdminSession(req, res, adm.id);
    res.json({ admin: { id: adm.id, name: adm.name, email: adm.email, role: adm.role } });
  } catch (err) {
    console.error('Admin sign-in failed:', err);
    res.status(500).json({ error: 'Could not sign in. Please try again.' });
  }
});

app.post('/api/auth/admin/logout', endAdminSession);

app.get('/api/admin/overview', requireAdmin, async (req, res) => {
  try {
    await expireMemberships();
    const [[{ pendingAgentRequests }]] = await pool.query("SELECT COUNT(*) AS pendingAgentRequests FROM agent_requests WHERE status='pending'");
    const [countryRows] = await pool.query('SELECT * FROM countries ORDER BY name ASC');
    const [agentRows] = await pool.query('SELECT * FROM agents ORDER BY created_at DESC');
    const [custRows] = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
    const [leadRows] = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
    const agentPlans = await getAgentPlans();
    const [logRows] = await pool.query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 80');
    const [[settingsRow]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');

    const [[passDays], [reviewRows], [captures]] = await Promise.all([
      pool.query(`SELECT country_id, FLOOR(purchased_at_ms / 86400000) AS day_utc,
        COUNT(*) AS purchases, SUM(amount_paid) AS amount
        FROM customer_country_passes GROUP BY country_id, day_utc`),
      pool.query(`SELECT country_id, created_at, reviewed_at, amount_paid
        FROM visa_verification_applications`),
      pool.query(`SELECT purpose, LEFT(key_id, 8) AS mode, DATE(fulfilled_at) AS paid_on,
        COUNT(*) AS payments, SUM(amount) AS amount FROM checkout_orders
        WHERE fulfilled_at IS NOT NULL GROUP BY purpose, mode, paid_on`),
    ]);

    const customers = await Promise.all(custRows.map(mapCustomerRow));
    res.json({
      admin: req.admin,
      pendingAgentRequests: Number(pendingAgentRequests),
      billing: await getBilling(),
      countries: mapCountries(countryRows, agentRows),
      captures: captures.map((row) => ({
        purpose: row.purpose,
        mode: row.mode === 'rzp_live' ? 'Live' : 'Test',
        paidOn: row.paid_on,
        payments: Number(row.payments),
        amount: Number(row.amount),
      })),
      passDays: passDays.map((row) => ({
        countryId: row.country_id,
        dayUtc: Number(row.day_utc),
        purchases: Number(row.purchases),
        amount: Number(row.amount),
      })),
      visaReviews: reviewRows.map((row) => ({
        countryId: row.country_id,
        createdAt: row.created_at,
        reviewed: Boolean(row.reviewed_at),
        amount: Number(row.amount_paid),
      })),
      agents: agentRows.map((a) => mapAgentRow(a, true)),
      customers,
      leads: leadRows.map((row) => ({ ...mapLeadRow(row), createdAtUtc: row.created_at })),
      agentPlans,
      siteSettings: settingsRow ? mapSettingsRow(settingsRow) : null,
      logs: logRows.map((l) => ({
        id: l.id,
        type: l.type,
        title: l.title,
        detail: l.detail,
        createdAtUtc: l.created_at,
        time: new Date(l.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const [[existing]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');
    const next = {
      brand_name: req.body.brandName ?? existing?.brand_name ?? 'VISAIGO',
      tagline: req.body.tagline ?? existing?.tagline ?? 'Fly · Travel · Settle · Thrive',
      logo_url: req.body.logoUrl ?? existing?.logo_url ?? '/logo.png',
      support_email: req.body.supportEmail ?? existing?.support_email ?? 'support@visaigo.com',
      support_phone: req.body.supportPhone ?? existing?.support_phone ?? '+91 98200 11223',
      whatsapp_number: req.body.whatsappNumber ?? existing?.whatsapp_number ?? '+919820011223',
      office_address: req.body.officeAddress ?? existing?.office_address ?? 'Mumbai, India',
      footer_description:
        req.body.footerDescription ??
        existing?.footer_description ??
        'Global visa advisory & traveler platform.',
      social_instagram: req.body.socialInstagram ?? existing?.social_instagram ?? '',
      social_linkedin: req.body.socialLinkedin ?? existing?.social_linkedin ?? '',
      social_youtube: req.body.socialYoutube ?? existing?.social_youtube ?? '',
      social_facebook: req.body.socialFacebook ?? existing?.social_facebook ?? '',
      social_x: req.body.socialX ?? existing?.social_x ?? '',
    };

    // Clean up old FTP logo if replaced with a new one
    if (
      existing?.logo_url &&
      existing.logo_url !== next.logo_url &&
      existing.logo_url.includes('/visaigo/')
    ) {
      deleteFromFtp(existing.logo_url).catch(() => {});
    }

    await pool.query(
      `INSERT INTO site_settings (
        id, brand_name, tagline, logo_url, support_email, support_phone, whatsapp_number,
        office_address, footer_description, social_instagram, social_linkedin, social_youtube, social_facebook, social_x
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        brand_name = VALUES(brand_name),
        tagline = VALUES(tagline),
        logo_url = VALUES(logo_url),
        support_email = VALUES(support_email),
        support_phone = VALUES(support_phone),
        whatsapp_number = VALUES(whatsapp_number),
        office_address = VALUES(office_address),
        footer_description = VALUES(footer_description),
        social_instagram = VALUES(social_instagram),
        social_linkedin = VALUES(social_linkedin),
        social_youtube = VALUES(social_youtube),
        social_facebook = VALUES(social_facebook),
        social_x = VALUES(social_x)`,
      [
        next.brand_name,
        next.tagline,
        next.logo_url,
        next.support_email,
        next.support_phone,
        next.whatsapp_number,
        next.office_address,
        next.footer_description,
        next.social_instagram,
        next.social_linkedin,
        next.social_youtube,
        next.social_facebook,
        next.social_x,
      ]
    );
    await addLog('admin', 'Updated Site Brand & Social Settings', `${next.brand_name} • ${next.support_email}`);

    const [[updated]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');
    res.json({ siteSettings: mapSettingsRow(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/verify-customer', requireAdmin, async (req, res) => {
  try {
    const { customerId, decision } = req.body;
    const status = decision === 'approve' ? 'verified' : 'rejected';
    await pool.query('UPDATE customers SET verification_status = ? WHERE id = ?', [status, customerId]);
    await addLog('admin', `Customer KYC ${status}`, `Customer ${customerId} -> ${status}`);
    res.json({ ok: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/agents', requireAdmin, saveAdminAgent);
app.put('/api/admin/agents/:id', requireAdmin, saveAdminAgent);

async function saveAdminAgent(req, res) {
  const { id } = req.params;
  const { name, email, agency = '', whatsapp = '', agentType, password = '', countries = [] } = req.body || {};
  const fields = [[name, 120], [email, 160], [agency, 160], [whatsapp, 40], [password, 72]];
  if (fields.some(([value, max]) => typeof value !== 'string' || value.length > max)
    || !name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    || !AGENT_TYPES.includes(agentType) || (!id && !password)
    || (password && (password.length < 8 || Buffer.byteLength(password) > 72))
    || !Array.isArray(countries) || countries.length > 250 || countries.some((country) => typeof country !== 'string' || country.length > 80)) {
    return res.status(400).json({ error: 'Check the name, email, category and password (8?72 bytes).' });
  }

  const countryIds = agentType === 'visa' ? countries : [];
  if (agentType === 'visa') {
    if (countryIds.length !== 1) return res.status(400).json({ error: 'Select exactly one country for a visa consultant.' });
    const [[country]] = await pool.query('SELECT id FROM countries WHERE id = ?', countryIds);
    if (!country) return res.status(400).json({ error: 'Select a country from the current country list.' });
  }

  const phone = agentType === 'visa_verifier' ? '' : whatsapp.trim();
  const values = [name.trim(), email.trim().toLowerCase(), agency.trim(), phone, phone, agentType, JSON.stringify(countryIds), visaReviewFeeInr];
  try {
    if (id) {
      const passwordHash = password ? await bcrypt.hash(password, 10) : null;
      const [result] = await pool.query(
        `UPDATE agents SET name = ?, email = ?, agency = ?, whatsapp = ?, whatsapp_display = ?,
          agent_type = ?, countries = ?, verification_fee_inr = ?, password_hash = COALESCE(?, password_hash) WHERE id = ?`,
        [...values, passwordHash, id]
      );
      if (!result.affectedRows) return res.status(404).json({ error: 'Agent not found.' });
    } else {
      await pool.query(
        `INSERT INTO agents (id, name, email, agency, whatsapp, whatsapp_display, agent_type,
          countries, verification_fee_inr, password_hash, verification_status, languages, documents, services_offered, work_showcase_videos)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', '[]', '[]', '[]', '[]')`,
        [randomUUID(), ...values, await bcrypt.hash(password, 10)]
      );
    }
    await addLog('agent', id ? 'Agent Updated' : 'Agent Added', name.trim());
    res.status(id ? 200 : 201).json({ ok: true });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'An agent already uses this email.' });
    console.error('Agent save failed:', error);
    res.status(500).json({ error: 'Could not save this agent.' });
  }
}

app.delete('/api/admin/agents/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const [result] = await pool.query(
    `DELETE FROM agents WHERE id = ? AND NOT EXISTS
      (SELECT 1 FROM visa_verification_applications WHERE agent_id = ?)
      AND NOT EXISTS (SELECT 1 FROM checkout_orders WHERE purpose = 'verification' AND agent_id = ?
        AND created_at >= CURRENT_TIMESTAMP - INTERVAL 2 DAY)
      AND NOT EXISTS (SELECT 1 FROM checkout_orders WHERE purpose = 'membership' AND owner_id = ?
        AND fulfilled_at IS NULL AND created_at >= CURRENT_TIMESTAMP - INTERVAL 2 DAY)`, [id, id, id, id]
  );
  if (!result.affectedRows) {
    const [[agent]] = await pool.query('SELECT id FROM agents WHERE id = ?', [id]);
    if (!agent) return res.status(404).json({ error: 'Agent not found.' });
    return res.status(409).json({ error: 'This agent has visa reviews or a recent checkout and cannot be deleted.' });
  }
  await addLog('agent', 'Agent Deleted', id);
  res.json({ ok: true });
});

// Serve built production frontend if dist exists (Hostinger / local production).
const DIST_DIR = path.resolve('dist');
if (!env.onVercel && fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

let prepared = null;

export async function prepareApp() {
  if (prepared) return prepared;
  prepared = (async () => {
    await initDatabaseSchema();
    await initGoogleLogin();
    await initAssistantAi();
    await initVisaVerifySettings();
    await initAssistantChats();
    await initAgentRequests();
    await initChat();
    await initAgentReviews();
    startSessionCleanup();
    await seedDatabaseIfNeeded();
    await seedDemoReviewsIfNeeded();
    await initBilling();
    await expireMemberships();

    if (env.onVercel) {
      registerChat(app, null);
    } else {
      const httpServer = createChatHttpServer(app);
      registerChat(app, httpServer);
      app.locals.httpServer = httpServer;
    }
  })();
  return prepared;
}

async function startServer() {
  await prepareApp();
  const httpServer = app.locals.httpServer;
  httpServer.listen(PORT, env.host, () => {
    logEnvSummary();
    console.log(`VISAIGO API listening on http://${env.host}:${PORT}`);
  });
}

export default app;

if (!env.onVercel) {
  startServer().catch((err) => {
    console.error('Failed to initialize server:', err);
    process.exit(1);
  });
}

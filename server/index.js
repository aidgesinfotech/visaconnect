import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { pool, initDatabaseSchema, safeJsonParse } from './db.js';
import { seedDatabaseIfNeeded } from './seed.js';
import { extractToken, requireRole, signToken, verifyToken } from './middleware/auth.js';
import { deleteFromFtp, listFtpFolder, uploadBufferToFtp } from './ftp.js';

const PORT = Number(process.env.PORT || 5646);
const app = express();

app.use(cors());
app.use(express.json({ limit: '15mb' }));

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
      supportEmail: 'support@visaigo.in',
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

function mapPlanRow(row) {
  return {
    agentType: row.agent_type,
    displayName: row.display_name,
    planTitle: row.plan_title,
    monthlyFeeInr: Number(row.monthly_fee_inr),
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
    whatsapp: row.whatsapp,
    whatsappDisplay: row.whatsapp_display || row.whatsapp,
    countries: safeJsonParse(row.countries, []),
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

async function addLog(type, title, detail) {
  await pool.query(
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

// --- HOSTINGER FTP MEDIA UPLOAD & DELETE ---
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }
    const folder = req.query.folder || req.body?.folder || 'uploads';
    const result = await uploadBufferToFtp(req.file.buffer, req.file.originalname, String(folder));
    res.json({
      url: result.url,
      remotePath: result.remotePath,
      name: req.file.originalname,
      size: `${Math.max(1, Math.round(req.file.size / 1024))} KB`,
      mimetype: req.file.mimetype,
    });
  } catch (err) {
    console.error('FTP UPLOAD ERROR:', err);
    res.status(500).json({ error: `FTP upload failed: ${err.message}` });
  }
});

app.delete('/api/upload', async (req, res) => {
  try {
    const targetUrl = req.body?.url || req.query?.url;
    if (!targetUrl) {
      return res.status(400).json({ error: 'Target file URL is required.' });
    }
    const result = await deleteFromFtp(String(targetUrl));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- BOOTSTRAP (Public catalog + plans + site settings + optional session hydrate) ---
app.get('/api/bootstrap', async (req, res) => {
  try {
    const [countryRows] = await pool.query('SELECT * FROM countries ORDER BY name ASC');
    const [planRows] = await pool.query('SELECT * FROM agent_plans');
    const [agentRows] = await pool.query('SELECT * FROM agents ORDER BY created_at DESC');
    const [[settingsRow]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');

    // Compute how many ACTIVE & VERIFIED 'visa' agents cover each country
    const visaAgentCountByCountry = {};
    for (const ag of agentRows) {
      if (
        ag.agent_type === 'visa' &&
        ag.verification_status === 'verified' &&
        ag.subscription_status === 'active'
      ) {
        const list = safeJsonParse(ag.countries, []);
        for (const cid of list) {
          visaAgentCountByCountry[cid] = (visaAgentCountByCountry[cid] || 0) + 1;
        }
      }
    }

    const countries = countryRows.map((c) => mapCountryRow(c, visaAgentCountByCountry[c.id] || 0));
    const agentPlans = planRows.map(mapPlanRow);
    const publicAgents = agentRows
      .filter((a) => a.verification_status === 'verified' && a.subscription_status === 'active')
      .map((a) => mapAgentRow(a, false));

    let currentCustomer = null;
    let currentAgent = null;
    let currentAdmin = null;
    let leads = [];
    let logs = [];

    const token = extractToken(req);
    if (token) {
      try {
        const auth = verifyToken(token);
        if (auth.role === 'customer') {
          const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [auth.id]);
          if (cust) {
            currentCustomer = await mapCustomerRow(cust);
            const [leadRows] = await pool.query(
              'SELECT * FROM leads WHERE customer_id = ? ORDER BY created_at DESC',
              [cust.id]
            );
            leads = leadRows.map(mapLeadRow);
          }
        } else if (auth.role === 'agent') {
          const [[ag]] = await pool.query('SELECT * FROM agents WHERE id = ?', [auth.id]);
          if (ag) {
            currentAgent = mapAgentRow(ag, true);
            const [leadRows] = await pool.query(
              'SELECT * FROM leads WHERE agent_id = ? ORDER BY created_at DESC',
              [ag.id]
            );
            leads = leadRows.map(mapLeadRow);
          }
        } else if (auth.role === 'admin') {
          const [[adm]] = await pool.query('SELECT * FROM admins WHERE id = ?', [auth.id]);
          if (adm) {
            currentAdmin = { id: adm.id, name: adm.name, email: adm.email, role: adm.role };
          }
        }
      } catch {
        // Ignore expired/invalid token on public bootstrap
      }
    }

    res.json({
      countries,
      agentPlans,
      agents: publicAgents,
      siteSettings: mapSettingsRow(settingsRow),
      currentCustomer,
      currentAgent,
      currentAdmin,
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
      return res.status(400).json({ error: 'Full Name, Email, WhatsApp Number, and Password are required.' });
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
    const token = signToken({ role: 'customer', id: customer.id, email: customer.email });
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
    const token = signToken({ role: 'customer', id: customer.id, email: customer.email });
    res.json({ token, customer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customer/verify-passport', requireRole('customer'), async (req, res) => {
  try {
    const { name, passportNumber, nationality, issuingCountry, dob, passportExpiry, uploadedFile, instantVerify = true } =
      req.body;
    const status = instantVerify ? 'verified' : 'pending';
    const today = new Date().toISOString().slice(0, 10);

    await pool.query(
      `UPDATE customers SET
        name = COALESCE(?, name),
        passport_number = ?,
        nationality = ?,
        issuing_country = ?,
        dob = ?,
        passport_expiry = ?,
        uploaded_file = ?,
        verification_status = ?,
        submitted_at = ?
       WHERE id = ?`,
      [
        name?.trim() || null,
        (passportNumber || '').toUpperCase(),
        nationality || 'India',
        issuingCountry || 'India',
        dob || '1996-05-14',
        passportExpiry || '2032-08-22',
        uploadedFile || 'Passport_Bio_Scan.pdf',
        status,
        today,
        req.auth.id,
      ]
    );
    await addLog(
      'passport',
      status === 'verified' ? 'Customer Verification Completed' : 'Customer Verification Pending Review',
      `${name || 'Traveler'} (${passportNumber || 'ID'})`
    );

    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
    res.json({ customer: await mapCustomerRow(cust) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customer/select-country', requireRole('customer'), async (req, res) => {
  try {
    const { countryId } = req.body;
    const [[country]] = await pool.query('SELECT * FROM countries WHERE id = ?', [countryId]);
    if (!country) {
      return res.status(404).json({ error: 'Selected country not found.' });
    }

    // Strict check: Country MUST have at least 1 active verified Visa Agent
    const [agentRows] = await pool.query(
      `SELECT * FROM agents WHERE agent_type = 'visa' AND verification_status = 'verified' AND subscription_status = 'active'`
    );
    const matchingAgents = agentRows.filter((a) => safeJsonParse(a.countries, []).includes(countryId));
    if (matchingAgents.length === 0) {
      return res.status(400).json({
        error: `${country.name} is currently locked because no verified Visa Agents cover it yet.`,
      });
    }

    await pool.query('UPDATE customers SET selected_country_id = ? WHERE id = ?', [countryId, req.auth.id]);
    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);

    const [[existingLead]] = await pool.query(
      'SELECT id FROM leads WHERE customer_id = ? AND country_id = ?',
      [req.auth.id, countryId]
    );
    if (!existingLead) {
      const leadId = `lead-${Date.now()}`;
      const primaryAgent = matchingAgents[0];
      await pool.query(
        `INSERT INTO leads (
          id, customer_id, customer_name, customer_email, customer_phone,
          passport_number, passport_verified, country_id, country_name,
          agent_id, agent_name, agent_type, package_title, package_price, pass_fee_paid, status, message_preview
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'visa', ?, ?, 0, 'Country Selected • Pass Pending', ?)`,
        [
          leadId,
          cust.id,
          cust.name,
          cust.email,
          cust.phone,
          cust.passport_number || '',
          cust.verification_status === 'verified' ? 1 : 0,
          country.id,
          country.name,
          primaryAgent.id,
          primaryAgent.name,
          `24h ${country.name} Pass (Pending Payment)`,
          Number(country.starting_price),
          `${cust.name} selected ${country.name}. Awaiting ₹499 pass activation.`,
        ]
      );
    }

    res.json({ customer: await mapCustomerRow(cust) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customer/purchase-pass', requireRole('customer'), async (req, res) => {
  try {
    const { countryId } = req.body;
    const [[country]] = await pool.query('SELECT * FROM countries WHERE id = ?', [countryId]);
    if (!country) return res.status(404).json({ error: 'Country not found.' });

    const [[visaPlan]] = await pool.query(`SELECT * FROM agent_plans WHERE agent_type = 'visa'`);
    const passAmount = Number(visaPlan?.customer_pass_fee_inr || 499);

    const [agentRows] = await pool.query(
      `SELECT * FROM agents WHERE agent_type = 'visa' AND verification_status = 'verified' AND subscription_status = 'active'`
    );
    const matchingAgents = agentRows.filter((a) => safeJsonParse(a.countries, []).includes(countryId));
    if (matchingAgents.length === 0) {
      return res.status(400).json({ error: `${country.name} has no active Visa Agents to unlock.` });
    }

    const nowMs = Date.now();
    const expiresAtMs = nowMs + 24 * 60 * 60 * 1000;
    const paymentRef = `PAY-${Math.floor(100000 + Math.random() * 899999)}`;

    await pool.query(
      `INSERT INTO customer_country_passes (id, customer_id, country_id, amount_paid, payment_ref, purchased_at_ms, expires_at_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [`pass-${nowMs}`, req.auth.id, countryId, passAmount, paymentRef, nowMs, expiresAtMs]
    );
    await pool.query('UPDATE customers SET selected_country_id = ? WHERE id = ?', [countryId, req.auth.id]);

    const [[cust]] = await pool.query('SELECT * FROM customers WHERE id = ?', [req.auth.id]);
    const leadId = `lead-${nowMs}`;
    const primaryAgent = matchingAgents[0];

    await pool.query(
      `INSERT INTO leads (
        id, customer_id, customer_name, customer_email, customer_phone,
        passport_number, passport_verified, country_id, country_name,
        agent_id, agent_name, agent_type, package_title, package_price, pass_fee_paid, status, message_preview
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'visa', ?, ?, ?, '24h Access Active', ?)`,
      [
        leadId,
        cust.id,
        cust.name,
        cust.email,
        cust.phone,
        cust.passport_number || '',
        cust.verification_status === 'verified' ? 1 : 0,
        country.id,
        country.name,
        primaryAgent.id,
        primaryAgent.name,
        `24h ${country.name} Specialist Access`,
        passAmount,
        passAmount,
        `Paid ₹${passAmount} (${paymentRef}) to unlock ${matchingAgents.length} verified ${country.name} Visa Agent(s).`,
      ]
    );

    await addLog(
      'payment',
      `₹${passAmount} Country Pass Unlocked`,
      `${cust.name} unlocked ${country.name} for 24h (${paymentRef})`
    );

    res.json({ customer: await mapCustomerRow(cust), paymentRef });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customer/expire-pass', requireRole('customer'), async (req, res) => {
  try {
    const { countryId } = req.body;
    await pool.query(
      'UPDATE customer_country_passes SET expires_at_ms = ? WHERE customer_id = ? AND country_id = ?',
      [Date.now() - 1000, req.auth.id, countryId]
    );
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
app.post('/api/auth/agent/register', async (req, res) => {
  try {
    const { name, email, phone, password, agency, agentType = 'visa' } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: 'Name, email, WhatsApp number, and password are required.' });
    }
    const validTypes = ['visa', 'student_loan', 'passport', 'flight_ticket'];
    const safeType = validTypes.includes(agentType) ? agentType : 'visa';
    const cleanEmail = email.trim().toLowerCase();

    const [[existing]] = await pool.query('SELECT id FROM agents WHERE email = ?', [cleanEmail]);
    if (existing) {
      return res.status(409).json({ error: 'An agent account with this email already exists.' });
    }

    const id = `agent-${Date.now()}`;
    const hash = await bcrypt.hash(password, 10);
    const digits = phone.replace(/[^+\d]/g, '');

    await pool.query(
      `INSERT INTO agents (
        id, agent_type, name, email, password_hash, agency, whatsapp, whatsapp_display,
        countries, languages, documents, services_offered, work_showcase_videos, verification_status, subscription_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '[]', '["English","Hindi"]', '[]', '[]', '[]', 'not_submitted', 'inactive')`,
      [id, safeType, name.trim(), cleanEmail, hash, (agency || `${name.trim()} Advisory`).trim(), digits, phone.trim()]
    );
    await addLog('agent_doc', 'New Agent Partner Registered', `${name.trim()} (${safeType})`);

    const [[row]] = await pool.query('SELECT * FROM agents WHERE id = ?', [id]);
    const agent = mapAgentRow(row, true);
    const token = signToken({ role: 'agent', id: agent.id, email: agent.email });
    res.status(201).json({ token, agent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/agent/login', async (req, res) => {
  try {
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
    const token = signToken({ role: 'agent', id: agent.id, email: agent.email });
    res.json({ token, agent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/agent/kyc', requireRole('agent'), async (req, res) => {
  try {
    const {
      agentType,
      agency,
      whatsapp,
      countries,
      languages,
      bio,
      licenseNumber,
      licenseDoc,
      faceSelfieUrl,
      officeVideoUrl,
      bankAccountHolder,
      bankAccountNumber,
      bankIfsc,
      bankName,
      bankProofDoc,
      passportNumber,
      passportDoc,
      brandLogo,
      brandTagline,
      officeAddress,
      websiteUrl,
      servicesOffered,
      instantVerify = false,
    } = req.body;

    const status = instantVerify ? 'verified' : 'pending';
    const [[existing]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    if (!existing) return res.status(404).json({ error: 'Agent not found.' });

    const safeType = ['visa', 'student_loan', 'passport', 'flight_ticket'].includes(agentType)
      ? agentType
      : existing.agent_type;

    await pool.query(
      `UPDATE agents SET
        agent_type = ?,
        agency = ?,
        whatsapp = ?,
        whatsapp_display = ?,
        countries = ?,
        languages = ?,
        bio = ?,
        license_number = ?,
        license_doc = ?,
        face_selfie_url = ?,
        office_video_url = ?,
        bank_account_holder = ?,
        bank_account_number = ?,
        bank_ifsc = ?,
        bank_name = ?,
        bank_proof_doc = ?,
        passport_number = ?,
        passport_doc = ?,
        brand_logo = ?,
        brand_tagline = ?,
        office_address = ?,
        website_url = ?,
        services_offered = ?,
        verification_status = ?
       WHERE id = ?`,
      [
        safeType,
        agency || existing.agency,
        (whatsapp || existing.whatsapp).replace(/[^+\d]/g, ''),
        whatsapp || existing.whatsapp_display,
        JSON.stringify(Array.isArray(countries) ? countries : safeJsonParse(existing.countries, [])),
        JSON.stringify(Array.isArray(languages) ? languages : safeJsonParse(existing.languages, ['English'])),
        bio ?? existing.bio,
        licenseNumber || existing.license_number,
        licenseDoc || existing.license_doc,
        faceSelfieUrl || existing.face_selfie_url,
        officeVideoUrl || existing.office_video_url,
        bankAccountHolder || existing.bank_account_holder,
        bankAccountNumber || existing.bank_account_number,
        (bankIfsc || existing.bank_ifsc || '').toUpperCase(),
        bankName || existing.bank_name,
        bankProofDoc || existing.bank_proof_doc,
        (passportNumber || existing.passport_number || '').toUpperCase(),
        passportDoc || existing.passport_doc,
        brandLogo || existing.brand_logo,
        brandTagline ?? existing.brand_tagline,
        officeAddress ?? existing.office_address,
        websiteUrl ?? existing.website_url,
        JSON.stringify(Array.isArray(servicesOffered) ? servicesOffered : safeJsonParse(existing.services_offered, [])),
        status,
        req.auth.id,
      ]
    );

    await addLog(
      'agent_doc',
      instantVerify ? '5-Part Agent KYC Verified' : '5-Part Agent KYC Submitted',
      `${existing.name} (${safeType}) • License, Face, Office Video, Bank, Passport`
    );

    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/agent/branding', requireRole('agent'), async (req, res) => {
  try {
    const { agency, brandLogo, brandTagline, officeAddress, websiteUrl, bio, servicesOffered, countries } =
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
        services_offered = ?,
        countries = ?
       WHERE id = ?`,
      [
        agency ?? existing.agency,
        brandLogo ?? existing.brand_logo,
        brandTagline ?? existing.brand_tagline,
        officeAddress ?? existing.office_address,
        websiteUrl ?? existing.website_url,
        bio ?? existing.bio,
        JSON.stringify(servicesOffered ?? safeJsonParse(existing.services_offered, [])),
        JSON.stringify(countries ?? safeJsonParse(existing.countries, [])),
        req.auth.id,
      ]
    );

    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/agent/showcase-video', requireRole('agent'), async (req, res) => {
  try {
    const { title, caption, videoUrl, duration = '01:30' } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    if (!existing) return res.status(404).json({ error: 'Agent not found.' });

    const current = safeJsonParse(existing.work_showcase_videos, []);
    const newVid = {
      id: `vid-${Date.now()}`,
      title: title || 'Client Case Walkthrough',
      caption: caption || 'Verified specialist showcase video',
      videoUrl: videoUrl || '/images/visa-consult.jpg',
      duration,
    };
    const next = [newVid, ...current];
    await pool.query('UPDATE agents SET work_showcase_videos = ? WHERE id = ?', [
      JSON.stringify(next),
      req.auth.id,
    ]);
    await addLog('agent_doc', 'Work Showcase Video Added', `${existing.name} uploaded "${newVid.title}"`);

    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/agent/showcase-video/:videoId', requireRole('agent'), async (req, res) => {
  try {
    const [[existing]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    const current = safeJsonParse(existing.work_showcase_videos, []);
    const target = current.find((v) => v.id === req.params.videoId);
    const next = current.filter((v) => v.id !== req.params.videoId);
    await pool.query('UPDATE agents SET work_showcase_videos = ? WHERE id = ?', [
      JSON.stringify(next),
      req.auth.id,
    ]);
    if (target?.videoUrl?.includes('/visaigo/')) {
      deleteFromFtp(target.videoUrl).catch(() => {});
    }
    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/agent/posts', requireRole('agent'), async (req, res) => {
  try {
    const { title, category, description, mediaUrl, mediaType, highlights } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    if (!existing) return res.status(404).json({ error: 'Agent not found.' });

    const current = safeJsonParse(existing.work_posts, []);
    const cleanMedia = mediaUrl || '/images/visa-consult.jpg';
    const detectedType =
      mediaType || (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(cleanMedia) ? 'video' : 'image');
    const cleanHighlights = Array.isArray(highlights)
      ? highlights.map((x) => String(x).trim()).filter(Boolean)
      : String(highlights || '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);

    const newPost = {
      id: `post-${Date.now()}`,
      title: String(title || 'Verified Specialist Update').trim(),
      category: String(category || 'Service Update').trim(),
      description: String(description || '').trim(),
      mediaUrl: cleanMedia,
      mediaType: detectedType,
      highlights: cleanHighlights,
      publishedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [newPost, ...current];
    await pool.query('UPDATE agents SET work_posts = ? WHERE id = ?', [
      JSON.stringify(next),
      req.auth.id,
    ]);
    await addLog('agent_post', 'Agent Post Published', `${existing.name} published "${newPost.title}"`);

    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true), post: newPost });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/agent/posts/:postId', requireRole('agent'), async (req, res) => {
  try {
    const [[existing]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    if (!existing) return res.status(404).json({ error: 'Agent not found.' });
    const current = safeJsonParse(existing.work_posts, []);
    const target = current.find((p) => p.id === req.params.postId);
    const next = current.filter((p) => p.id !== req.params.postId);
    await pool.query('UPDATE agents SET work_posts = ? WHERE id = ?', [
      JSON.stringify(next),
      req.auth.id,
    ]);
    if (target?.mediaUrl?.includes('/visaigo/')) {
      deleteFromFtp(target.mediaUrl).catch(() => {});
    }
    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/agent/subscribe', requireRole('agent'), async (req, res) => {
  try {
    const [[ag]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    if (!ag) return res.status(404).json({ error: 'Agent not found.' });
    if (ag.verification_status !== 'verified') {
      return res.status(400).json({ error: 'Complete 5-part KYC approval before activating your monthly plan.' });
    }

    const [[plan]] = await pool.query('SELECT * FROM agent_plans WHERE agent_type = ?', [ag.agent_type]);
    const fee = Number(plan?.monthly_fee_inr || 5000);
    const planTitle = plan?.plan_title || 'Verified Partner Plan';
    const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    await pool.query(
      `UPDATE agents SET
        subscription_plan = ?,
        subscription_status = 'active',
        subscription_fee_inr = ?,
        subscription_expires_at = ?
       WHERE id = ?`,
      [planTitle, fee, nextMonth, req.auth.id]
    );
    await addLog(
      'subscription',
      `Agent Subscription Activated (₹${fee.toLocaleString('en-IN')}/mo)`,
      `${ag.name} (${ag.agent_type}) activated ${planTitle}`
    );

    const [[updated]] = await pool.query('SELECT * FROM agents WHERE id = ?', [req.auth.id]);
    res.json({ agent: mapAgentRow(updated, true) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= LEADS & WHATSAPP CONNECT =================
app.post('/api/leads', async (req, res) => {
  try {
    const {
      customerId = 'guest',
      customerName = 'Prospective Traveler',
      customerEmail = '',
      customerPhone = 'Provided on WhatsApp',
      passportNumber = '',
      passportVerified = false,
      countryId = '',
      countryName = 'Global',
      agentId,
      agentName,
      agentType = 'visa',
      packageTitle,
      packagePrice = 0,
      passFeePaid = 0,
      messagePreview = '',
    } = req.body;

    const id = `lead-${Date.now()}`;
    await pool.query(
      `INSERT INTO leads (
        id, customer_id, customer_name, customer_email, customer_phone,
        passport_number, passport_verified, country_id, country_name,
        agent_id, agent_name, agent_type, package_title, package_price, pass_fee_paid, status, message_preview
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'WhatsApp Sent', ?)`,
      [
        id,
        customerId,
        customerName,
        customerEmail,
        customerPhone,
        passportNumber,
        passportVerified ? 1 : 0,
        countryId,
        countryName,
        agentId,
        agentName,
        agentType,
        packageTitle || `${agentType.replace('_', ' ')} Inquiry`,
        Number(packagePrice || 0),
        Number(passFeePaid || 0),
        messagePreview || `WhatsApp inquiry sent to ${agentName}.`,
      ]
    );
    await addLog('whatsapp', `WhatsApp Lead (${agentType})`, `${customerName} -> ${agentName}`);

    const [[row]] = await pool.query('SELECT * FROM leads WHERE id = ?', [id]);
    res.status(201).json({ lead: mapLeadRow(row) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/leads/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE leads SET status = ? WHERE id = ?', [status, req.params.id]);
    await addLog('crm', 'Lead Status Updated', `Lead ${req.params.id} marked as ${status}`);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= ADMIN AUTH & MANAGEMENT ROUTES =================
app.post('/api/auth/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    const [[adm]] = await pool.query('SELECT * FROM admins WHERE email = ?', [cleanEmail]);
    if (!adm) return res.status(401).json({ error: 'Invalid admin credentials.' });
    const valid = await bcrypt.compare(password || '', adm.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid admin credentials.' });

    const admin = { id: adm.id, name: adm.name, email: adm.email, role: adm.role };
    const token = signToken({ role: 'admin', id: adm.id, email: adm.email });
    res.json({ token, admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/overview', requireRole('admin'), async (_req, res) => {
  try {
    const [agentRows] = await pool.query('SELECT * FROM agents ORDER BY created_at DESC');
    const [custRows] = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
    const [leadRows] = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
    const [planRows] = await pool.query('SELECT * FROM agent_plans');
    const [logRows] = await pool.query('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 80');
    const [[settingsRow]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');

    const customers = await Promise.all(custRows.map(mapCustomerRow));
    res.json({
      agents: agentRows.map((a) => mapAgentRow(a, true)),
      customers,
      leads: leadRows.map(mapLeadRow),
      agentPlans: planRows.map(mapPlanRow),
      siteSettings: mapSettingsRow(settingsRow),
      logs: logRows.map((l) => ({
        id: l.id,
        type: l.type,
        title: l.title,
        detail: l.detail,
        time: new Date(l.created_at).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/settings', requireRole('admin'), async (req, res) => {
  try {
    const [[existing]] = await pool.query('SELECT * FROM site_settings WHERE id = 1');
    const next = {
      brand_name: req.body.brandName ?? existing?.brand_name ?? 'VISAIGO',
      tagline: req.body.tagline ?? existing?.tagline ?? 'Fly · Travel · Settle · Thrive',
      logo_url: req.body.logoUrl ?? existing?.logo_url ?? '/logo.png',
      support_email: req.body.supportEmail ?? existing?.support_email ?? 'support@visaigo.in',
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

app.get('/api/admin/ftp-files', requireRole('admin'), async (req, res) => {
  try {
    const folder = req.query.folder || 'uploads';
    const files = await listFtpFolder(String(folder));
    res.json({ folder, files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/admin/ftp-files', requireRole('admin'), async (req, res) => {
  try {
    const result = await deleteFromFtp(req.body?.url || '');
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/verify-customer', requireRole('admin'), async (req, res) => {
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

app.post('/api/admin/verify-agent', requireRole('admin'), async (req, res) => {
  try {
    const { agentId, decision } = req.body;
    const status = decision === 'approve' ? 'verified' : 'rejected';
    await pool.query('UPDATE agents SET verification_status = ? WHERE id = ?', [status, agentId]);
    await addLog('admin', `Agent 5-Part KYC ${status}`, `Agent ${agentId} -> ${status}`);
    res.json({ ok: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/plans/:agentType', requireRole('admin'), async (req, res) => {
  try {
    const { agentType } = req.params;
    const { monthlyFeeInr, planTitle, customerPassFeeInr, description } = req.body;
    const [[existing]] = await pool.query('SELECT * FROM agent_plans WHERE agent_type = ?', [agentType]);
    if (!existing) return res.status(404).json({ error: 'Agent plan category not found.' });

    await pool.query(
      `UPDATE agent_plans SET
        monthly_fee_inr = ?,
        plan_title = ?,
        customer_pass_fee_inr = ?,
        description = ?
       WHERE agent_type = ?`,
      [
        Number(monthlyFeeInr ?? existing.monthly_fee_inr),
        planTitle ?? existing.plan_title,
        agentType === 'visa' ? Number(customerPassFeeInr ?? existing.customer_pass_fee_inr) : 0,
        description ?? existing.description,
        agentType,
      ]
    );
    await addLog(
      'admin',
      `Updated ${existing.display_name} Plan`,
      `Monthly fee set to ₹${Number(monthlyFeeInr ?? existing.monthly_fee_inr).toLocaleString('en-IN')}/mo`
    );

    const [[updated]] = await pool.query('SELECT * FROM agent_plans WHERE agent_type = ?', [agentType]);
    res.json({ plan: mapPlanRow(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built production frontend if dist exists
const DIST_DIR = path.resolve('dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Start API Server after schema + seed check
async function startServer() {
  await initDatabaseSchema();
  await seedDatabaseIfNeeded();
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`VISAIGO Production API listening on http://127.0.0.1:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to initialize server:', err);
  process.exit(1);
});

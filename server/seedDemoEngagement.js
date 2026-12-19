import { pool } from './db.js';

const CUSTOMER_ID = 'qa-login-customer';
const AGENT_ID = 'qa-login-visa';
const COUNTRY_ID = 'canada';
const PASS_ID = 'pass-qa-canada';
const THREAD_ID = 'thread-qa-canada-visa';

const DEMO_MESSAGES = [
  {
    id: 'msg-qa-1',
    role: 'system',
    senderId: '',
    offsetMin: -180,
    body: 'Chat opened for Canada · 24-hour country pass active. Keep this conversation for study / work / PR guidance.',
  },
  {
    id: 'msg-qa-2',
    role: 'customer',
    senderId: CUSTOMER_ID,
    offsetMin: -165,
    body: 'Hi — I want to apply for a Canada study permit for September intake. My IELTS is 7.0 overall and I have a DLI offer from Toronto.',
  },
  {
    id: 'msg-qa-3',
    role: 'agent',
    senderId: AGENT_ID,
    offsetMin: -150,
    body: 'Welcome! Happy to help. Please share your LOA, GIC proof status, and passport bio page when ready. We will map SDS vs regular stream first.',
  },
  {
    id: 'msg-qa-4',
    role: 'customer',
    senderId: CUSTOMER_ID,
    offsetMin: -120,
    body: 'LOA is ready. GIC is pending — I can open it this week. Also need help with SOP structure.',
  },
  {
    id: 'msg-qa-5',
    role: 'agent',
    senderId: AGENT_ID,
    offsetMin: -90,
    body: 'Perfect. Open GIC with Scotiabank or CIBC (CAD 20,635+). I will send an SOP outline tonight and a document checklist for SDS.',
  },
  {
    id: 'msg-qa-6',
    role: 'customer',
    senderId: CUSTOMER_ID,
    offsetMin: -45,
    body: 'Thanks. Can we also check if my spouse can apply as an open work permit dependent?',
  },
  {
    id: 'msg-qa-7',
    role: 'agent',
    senderId: AGENT_ID,
    offsetMin: -20,
    body: 'Yes — if your program is eligible PGWP-aligned, we can file SOWP together. Share marriage certificate + spouse passport and I will confirm eligibility today.',
  },
];

/**
 * Ensures demo login accounts have an active Canada pass + sample chat thread.
 * Safe to run repeatedly (upsert / replace by fixed IDs).
 */
export async function ensureQaDemoEngagement() {
  const [[customer]] = await pool.query('SELECT id, email FROM customers WHERE id = ? OR email = ? LIMIT 1', [
    CUSTOMER_ID,
    'customer@demo.test',
  ]);
  const [[agent]] = await pool.query('SELECT id, email FROM agents WHERE id = ? OR email = ? LIMIT 1', [
    AGENT_ID,
    'visa@demo.test',
  ]);

  if (!customer || !agent) {
    return {
      ok: false,
      error: 'Demo customer (customer@demo.test) or visa agent (visa@demo.test) not found.',
    };
  }

  const customerId = customer.id;
  const agentId = agent.id;
  const now = Date.now();
  const expiresAt = now + 24 * 60 * 60 * 1000;

  await pool.query(
    `UPDATE customers SET
      name = COALESCE(NULLIF(name, ''), 'Demo Customer'),
      verification_status = 'verified',
      selected_country_id = ?,
      nationality = COALESCE(NULLIF(nationality, ''), 'India'),
      issuing_country = COALESCE(NULLIF(issuing_country, ''), 'India'),
      passport_number = COALESCE(NULLIF(passport_number, ''), 'Z9900112'),
      dob = COALESCE(NULLIF(dob, ''), '1997-06-15'),
      passport_expiry = COALESCE(NULLIF(passport_expiry, ''), '2031-06-15'),
      uploaded_file = COALESCE(NULLIF(uploaded_file, ''), 'Demo_Customer_Passport.pdf'),
      saved_destinations = ?,
      submitted_at = COALESCE(NULLIF(submitted_at, ''), ?)
     WHERE id = ?`,
    [COUNTRY_ID, JSON.stringify([COUNTRY_ID, 'united-kingdom']), new Date().toISOString().slice(0, 10), customerId]
  );

  await pool.query(
    `UPDATE agents SET
      name = 'Demo Visa Consultant',
      agency = 'VISAIGO Demo Desk',
      countries = ?,
      experience_years = GREATEST(experience_years, 6),
      languages = ?,
      bio = COALESCE(NULLIF(bio, ''), 'Demo Canada immigration desk for study permits, SDS filing, and Express Entry guidance.'),
      license_number = COALESCE(NULLIF(license_number, ''), 'RCIC-DEMO-9910'),
      verification_status = 'verified',
      subscription_plan = 'Partner membership',
      subscription_status = 'active',
      subscription_fee_inr = 5000,
      subscription_expires_at = ?,
      rating = 4.90,
      clients_helped = GREATEST(clients_helped, 120),
      brand_tagline = COALESCE(NULLIF(brand_tagline, ''), 'Canada study & PR desk — demo ready'),
      services_offered = ?
     WHERE id = ?`,
    [
      JSON.stringify([COUNTRY_ID, 'united-kingdom', 'united-states']),
      JSON.stringify(['English', 'Hindi']),
      new Date(now + 60 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      JSON.stringify(['Study Permit / SDS', 'Visitor Visa', 'Express Entry advisory']),
      agentId,
    ]
  );

  await pool.query(
    `INSERT INTO customer_country_passes
      (id, customer_id, country_id, amount_paid, payment_ref, purchased_at_ms, expires_at_ms)
     VALUES (?, ?, ?, 99, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
      customer_id = VALUES(customer_id),
      country_id = VALUES(country_id),
      amount_paid = VALUES(amount_paid),
      payment_ref = VALUES(payment_ref),
      purchased_at_ms = VALUES(purchased_at_ms),
      expires_at_ms = VALUES(expires_at_ms)`,
    [PASS_ID, customerId, COUNTRY_ID, `demo-pass-${PASS_ID}`, now - 30 * 60 * 1000, expiresAt]
  );

  const last = DEMO_MESSAGES[DEMO_MESSAGES.length - 1];
  const lastAt = now + last.offsetMin * 60 * 1000;

  await pool.query(
    `INSERT INTO chat_threads
      (id, customer_id, agent_id, country_id, lead_id, status, expires_at_ms, last_message_at, last_message_preview)
     VALUES (?, ?, ?, ?, NULL, 'open', ?, ?, ?)
     ON DUPLICATE KEY UPDATE
      customer_id = VALUES(customer_id),
      agent_id = VALUES(agent_id),
      country_id = VALUES(country_id),
      status = 'open',
      expires_at_ms = VALUES(expires_at_ms),
      last_message_at = VALUES(last_message_at),
      last_message_preview = VALUES(last_message_preview)`,
    [THREAD_ID, customerId, agentId, COUNTRY_ID, expiresAt, lastAt, last.body.slice(0, 220)]
  );

  for (const msg of DEMO_MESSAGES) {
    const createdAt = now + msg.offsetMin * 60 * 1000;
    await pool.query(
      `INSERT INTO chat_messages (id, thread_id, sender_role, sender_id, body, created_at_ms, read_at_ms)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         thread_id = VALUES(thread_id),
         sender_role = VALUES(sender_role),
         sender_id = VALUES(sender_id),
         body = VALUES(body),
         created_at_ms = VALUES(created_at_ms),
         read_at_ms = VALUES(read_at_ms)`,
      [
        msg.id,
        THREAD_ID,
        msg.role,
        msg.senderId,
        msg.body,
        createdAt,
        msg.role === 'customer' ? createdAt + 5 * 60 * 1000 : null,
      ]
    );
  }

  return {
    ok: true,
    customerId,
    agentId,
    countryId: COUNTRY_ID,
    passId: PASS_ID,
    passExpiresAt: new Date(expiresAt).toISOString(),
    threadId: THREAD_ID,
    messageCount: DEMO_MESSAGES.length,
    logins: {
      customer: 'customer@demo.test / Demo1234',
      agent: 'visa@demo.test / Demo1234',
    },
  };
}

import { pool } from './db.js';
import { requireAdmin } from './middleware/adminSession.js';
import { generateVisaAnswer } from '../src/utils/visaAssistantEngine.js';
import { appendAssistantExchange, resolveCustomerIdFromRequest } from './assistantChats.js';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_KEY = 'AQ.Ab8RN6JyIa0ljrhzo7eo0MCYdvB7qSIZXTIsj28ugcJ4TLYHMQ';
const DEFAULT_NAME = 'Storsee';
const DEFAULT_PROJECT_NAME = 'projects/966447854231';
const DEFAULT_PROJECT_NUMBER = '966447854231';

const PLATFORM_CONTEXT = `
VISAIGO platform facts (use only these product facts):
- VISAIGO is a marketplace, NOT a visa provider. It does not sell visas and does not publish visa/embassy fees or agent consultation prices.
- Customer flow: select a country → pay the country pass (platform fee) → unlock trusted verified agents for that country → chat in-app while the pass is active.
- Never invent visa fee amounts, bank-balance rules, IELTS cutoffs, package prices, or filing checklists as VISAIGO information.
- Never list or invent specific agent names, phones, emails, WhatsApp, or private contacts. After unlock, users browse agents inside VISAIGO.
- Never promote competitor platforms or agencies. Stay on VISAIGO only.
- If asked about visa requirements or fees, say VISAIGO does not provide that information publicly and they should unlock the country to ask a verified agent in chat.
`.trim();

export async function initAssistantAi() {
  await pool.query(`CREATE TABLE IF NOT EXISTS ai_assistant_settings (
    id TINYINT PRIMARY KEY,
    api_key TEXT NOT NULL DEFAULT '',
    display_name VARCHAR(120) NOT NULL DEFAULT '',
    project_name VARCHAR(255) NOT NULL DEFAULT '',
    project_number VARCHAR(64) NOT NULL DEFAULT '',
    model VARCHAR(120) NOT NULL DEFAULT 'gemini-2.0-flash',
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  await pool.query('INSERT IGNORE INTO ai_assistant_settings (id) VALUES (1)');

  const [[row]] = await pool.query('SELECT api_key, display_name FROM ai_assistant_settings WHERE id = 1');
  if (!row?.api_key) {
    await pool.query(
      `UPDATE ai_assistant_settings
       SET api_key = ?, display_name = ?, project_name = ?, project_number = ?, model = ?, enabled = 1
       WHERE id = 1`,
      [DEFAULT_KEY, DEFAULT_NAME, DEFAULT_PROJECT_NAME, DEFAULT_PROJECT_NUMBER, DEFAULT_MODEL]
    );
    console.log('Seeded Google AI Studio assistant settings (Storsee).');
  } else if (
    row.api_key
    && (!row.model
      || ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-3.8-flash', 'gemini-2.5-flash'].includes(row.model))
  ) {
    await pool.query('UPDATE ai_assistant_settings SET model = ? WHERE id = 1', [DEFAULT_MODEL]);
  }
}

async function loadSettings() {
  const [[row]] = await pool.query('SELECT * FROM ai_assistant_settings WHERE id = 1');
  return row || {
    api_key: '',
    display_name: '',
    project_name: '',
    project_number: '',
    model: DEFAULT_MODEL,
    enabled: 0,
  };
}

function settingsResponse(row) {
  return {
    apiKey: row.api_key || '',
    displayName: row.display_name || '',
    projectName: row.project_name || '',
    projectNumber: row.project_number || '',
    model: row.model || DEFAULT_MODEL,
    enabled: Boolean(Number(row.enabled)),
  };
}

function parseGeminiJson(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function askGemini({ apiKey, model, question, localHint }) {
  const system = `You are the VISAIGO AI Immigration Assistant for the VISAIGO platform only.

${PLATFORM_CONTEXT}

Rules:
1. Guide only as the VISAIGO marketplace: select country → pay country pass → unlock trusted verified agents → in-app chat.
2. Never give visa fee amounts, embassy fees, bank-fund figures, IELTS cutoffs, or consultation package prices.
3. Do not promote competing platforms or agencies.
4. Do not reveal specific agent identities or contact details.
5. Keep answers concise and actionable.
6. Respond with JSON only in this shape:
{"text":"main answer","highlights":["short bullet","short bullet"],"followUps":["question 1","question 2"],"portalLink":{"to":"/destinations","label":"Explore destinations →"}|null}
7. portalLink.to must be one of: /destinations, /assistant, /customer, /customer?tab=chats or null if not needed.
8. If asked about visa requirements or fees, say VISAIGO does not publish that — unlock the country and ask a verified agent in chat.`;

  const userPrompt = `User question: ${question}

Local assistant draft (may be weak; improve or replace while keeping VISAIGO-only rules):
${localHint || '(none)'}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || DEFAULT_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(28000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1024,
        responseMimeType: 'application/json',
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Gemini request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n') || '';
  const parsed = parseGeminiJson(text);
  if (!parsed?.text) {
    throw new Error('Gemini returned an empty answer.');
  }

  return {
    text: String(parsed.text).slice(0, 6000),
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights.map(String).slice(0, 4) : [],
    followUps: Array.isArray(parsed.followUps) ? parsed.followUps.map(String).slice(0, 4) : [],
    portalLink: parsed.portalLink && typeof parsed.portalLink === 'object' && parsed.portalLink.to
      ? { to: String(parsed.portalLink.to), label: String(parsed.portalLink.label || 'Open in VISAIGO →') }
      : null,
    countryId: null,
    countryName: null,
    confidence: 'high',
    source: 'gemini',
  };
}

export function registerAssistantAiRoutes(app) {
  app.get('/api/admin/ai-assistant', requireAdmin, async (_req, res) => {
    try {
      const row = await loadSettings();
      res.set('Cache-Control', 'no-store').json(settingsResponse(row));
    } catch (error) {
      console.error('Read AI settings failed:', error);
      res.status(500).json({ error: 'Could not load AI settings.' });
    }
  });

  app.put('/api/admin/ai-assistant', requireAdmin, async (req, res) => {
    try {
      const apiKey = String(req.body?.apiKey ?? '').trim();
      const displayName = String(req.body?.displayName ?? '').trim().slice(0, 120);
      const projectName = String(req.body?.projectName ?? '').trim().slice(0, 255);
      const projectNumber = String(req.body?.projectNumber ?? '').trim().slice(0, 64);
      const model = String(req.body?.model ?? DEFAULT_MODEL).trim().slice(0, 120) || DEFAULT_MODEL;
      const enabled = req.body?.enabled === true || req.body?.enabled === 'true' || req.body?.enabled === 1 || req.body?.enabled === '1';

      if (!apiKey) {
        return res.status(400).json({ error: 'API key is required.' });
      }

      await pool.query(
        `UPDATE ai_assistant_settings
         SET api_key = ?, display_name = ?, project_name = ?, project_number = ?, model = ?, enabled = ?
         WHERE id = 1`,
        [apiKey, displayName, projectName, projectNumber, model, enabled ? 1 : 0]
      );

      const row = await loadSettings();
      res.set('Cache-Control', 'no-store').json(settingsResponse(row));
    } catch (error) {
      console.error('Save AI settings failed:', error);
      res.status(500).json({ error: 'Could not save AI settings.' });
    }
  });

  app.post('/api/assistant/ask', async (req, res) => {
    try {
      const question = String(req.body?.question || '').trim().slice(0, 2000);
      if (!question) {
        return res.status(400).json({ error: 'Question is required.' });
      }

      const countries = Array.isArray(req.body?.countries) ? req.body.countries : [];
      const threadId = typeof req.body?.threadId === 'string' ? req.body.threadId.trim() : '';
      const local = generateVisaAnswer(question, countries);
      const confidence = local.confidence === 'low' ? 'low' : 'high';

      let reply = { ...local, confidence: 'high', source: 'local' };

      if (confidence !== 'high') {
        const settings = await loadSettings();
        if (Number(settings.enabled) && settings.api_key) {
          try {
            reply = await askGemini({
              apiKey: settings.api_key,
              model: settings.model || DEFAULT_MODEL,
              question,
              localHint: local.text,
            });
          } catch (error) {
            console.error('Gemini assistant fallback failed:', error.message || error);
            reply = { ...local, confidence: 'low', source: 'local', aiError: error.message };
          }
        } else {
          reply = { ...local, confidence: 'low', source: 'local' };
        }
      }

      const customerId = await resolveCustomerIdFromRequest(req);
      if (customerId && threadId) {
        try {
          const saved = await appendAssistantExchange({
            customerId,
            threadId,
            question,
            reply,
          });
          if (saved) reply.threadTitle = saved.title;
        } catch (error) {
          console.error('Persist assistant chat failed:', error.message || error);
        }
      }

      return res.json(reply);
    } catch (error) {
      console.error('Assistant ask failed:', error);
      res.status(500).json({ error: error.message || 'Could not answer right now.' });
    }
  });
}

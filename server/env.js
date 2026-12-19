import dotenv from 'dotenv';

dotenv.config();

function read(name, fallback = '') {
  const value = process.env[name];
  if (value == null) return fallback;
  return String(value).trim();
}

function required(name) {
  const value = read(name);
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function bool(name, fallback = false) {
  const value = read(name).toLowerCase();
  if (!value) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value);
}

function int(name, fallback) {
  const raw = read(name);
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new Error(`Environment variable ${name} must be a number.`);
  return value;
}

function list(name, fallback = []) {
  const raw = read(name);
  if (!raw) return fallback;
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function stripSlash(value) {
  return String(value || '').replace(/\/+$/, '');
}

const onVercel = Boolean(read('VERCEL'));
const nodeEnv = read('NODE_ENV', onVercel ? 'production' : 'development');
const isProd = nodeEnv === 'production';
const port = int('PORT', 5646);
const host = read('HOST', isProd ? '0.0.0.0' : '127.0.0.1');
const vercelHost = read('VERCEL_PROJECT_PRODUCTION_URL') || read('VERCEL_URL');
const vercelUrl = vercelHost ? `https://${vercelHost.replace(/^https?:\/\//, '')}` : '';
const appUrl = stripSlash(read('APP_URL', vercelUrl || (isProd ? '' : 'http://127.0.0.1:3000')));
const apiUrl = stripSlash(read('API_URL', vercelUrl || (isProd ? appUrl : `http://127.0.0.1:${port}`)));

const defaultCors = [
  'http://127.0.0.1:3000',
  'http://localhost:3000',
  'http://127.0.0.1:5646',
  'http://localhost:5646',
];
if (appUrl) defaultCors.push(appUrl);
if (vercelUrl) defaultCors.push(vercelUrl);

const corsOrigins = list('CORS_ORIGINS', defaultCors);

const ftpUploadDir = read('FTP_UPLOAD_DIR', '/public_html/visaigo').replace(/\/+$/, '') || '/public_html/visaigo';
const ftpParts = ftpUploadDir.split('/').filter(Boolean);
const ftpFolder = ftpParts.pop() || 'visaigo';
const ftpRoot = `/${ftpParts.join('/')}` || '/public_html';

export const env = {
  nodeEnv,
  isProd,
  onVercel,
  port,
  host,
  appUrl,
  apiUrl,
  corsOrigins,
  seedDemoData: bool('SEED_DEMO_DATA', false),

  db: {
    host: required('DB_HOST'),
    port: int('DB_PORT', 3306),
    user: required('DB_USER'),
    password: process.env.DB_PASSWORD ?? '',
    database: required('DB_NAME'),
    connectionLimit: int('DB_CONNECTION_LIMIT', onVercel ? 2 : isProd ? 5 : 10),
  },

  paymentConfigKey: required('PAYMENT_CONFIG_KEY'),
  googleConfigKey: read('GOOGLE_CONFIG_KEY') || required('PAYMENT_CONFIG_KEY'),
  razorpayKeyId: read('RAZORPAY_KEY_ID'),
  razorpayKeySecret: read('RAZORPAY_KEY_SECRET'),
  razorpayWebhookSecret: read('RAZORPAY_WEBHOOK_SECRET'),

  ftp: {
    host: read('FTP_HOST'),
    user: read('FTP_USER'),
    password: process.env.FTP_PASSWORD ?? '',
    secure: bool('FTP_SECURE', false),
    baseUrl: stripSlash(read('FTP_BASE_URL')),
    uploadDir: ftpUploadDir,
    root: ftpRoot,
    folder: ftpFolder,
  },

  vapid: {
    publicKey: read('VAPID_PUBLIC_KEY'),
    privateKey: read('VAPID_PRIVATE_KEY'),
    subject: read('VAPID_SUBJECT', 'mailto:support@visaigo.com'),
  },

  idAnalyzer: {
    apiKey: read('IDANALYZER_API_KEY'),
    webhookSecret: read('IDANALYZER_WEBHOOK_SECRET'),
  },
};

export function ftpConfigured() {
  const { host: ftpHost, user, password, baseUrl } = env.ftp;
  return Boolean(ftpHost && user && password && baseUrl);
}

export function corsOriginOption() {
  const allowed = new Set(env.corsOrigins);
  return (origin, callback) => {
    if (!origin || allowed.has(origin)) return callback(null, true);
    if (env.onVercel && /\.vercel\.app$/i.test(origin)) return callback(null, true);
    return callback(null, false);
  };
}

export function logEnvSummary() {
  console.log(
    `[env] ${env.nodeEnv} · listen ${env.host}:${env.port} · db ${env.db.host}/${env.db.database} · ftp ${
      ftpConfigured() ? 'on' : 'off'
    } · cors ${env.corsOrigins.length} origin(s)`,
  );
}

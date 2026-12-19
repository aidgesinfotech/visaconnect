import app, { prepareApp } from '../server/index.js';

export const config = {
  api: {
    bodyParser: false,
  },
  maxDuration: 60,
};

export default async function handler(req, res) {
  try {
    await prepareApp();
    return app(req, res);
  } catch (error) {
    console.error('Vercel API boot failed:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'API failed to start. Check Vercel environment variables.' }));
    }
  }
}

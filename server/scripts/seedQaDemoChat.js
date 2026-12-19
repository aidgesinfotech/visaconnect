import 'dotenv/config';
import { pool } from '../db.js';
import { ensureQaDemoEngagement } from '../seedDemoEngagement.js';

const result = await ensureQaDemoEngagement();
console.log(JSON.stringify(result, null, 2));
await pool.end();

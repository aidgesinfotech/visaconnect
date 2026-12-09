import { Readable } from 'node:stream';
import { Client } from 'basic-ftp';

const FTP_CONFIG = {
  host: process.env.FTP_HOST || '145.79.213.97',
  user: process.env.FTP_USER || 'u541604210.asset.sunkarseekho.com',
  password: process.env.FTP_PASSWORD || 'Aidges@1011',
  secure: process.env.FTP_SECURE === 'true',
};

const FTP_ROOT = '/public_html';
const SUBFOLDER_ROOT = 'visaigo';
const BASE_URL = (process.env.FTP_BASE_URL || 'https://asset.sunkarseekho.com').replace(/\/+$/, '');

function cleanSegment(val, fallback = 'media') {
  return (val || fallback).replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function uploadBufferToFtp(buffer, originalName, folder = 'uploads') {
  const safeFolder = cleanSegment(folder, 'uploads');
  const ext = (originalName.match(/\.([a-zA-Z0-9]+)$/)?.[1] || 'bin').toLowerCase();
  const baseName = originalName
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 48);
  const fileName = `${Date.now()}-${Math.round(Math.random() * 1e5)}-${baseName || 'file'}.${ext}`;
  const remoteDir = `${FTP_ROOT}/${SUBFOLDER_ROOT}/${safeFolder}`;
  const remotePath = `${remoteDir}/${fileName}`;
  const publicUrl = `${BASE_URL}/${SUBFOLDER_ROOT}/${safeFolder}/${fileName}`;

  const client = new Client(15000);
  try {
    await client.access(FTP_CONFIG);
    await client.ensureDir(remoteDir);
    await client.uploadFrom(Readable.from(buffer), remotePath);
    return { url: publicUrl, remotePath, fileName };
  } finally {
    client.close();
  }
}

export async function deleteFromFtp(publicUrl) {
  if (!publicUrl || !publicUrl.includes(SUBFOLDER_ROOT)) {
    return { deleted: false, reason: 'Not a managed FTP URL' };
  }

  // Extract path after BASE_URL or after "/visaigo/"
  const idx = publicUrl.indexOf(`/${SUBFOLDER_ROOT}/`);
  if (idx === -1) return { deleted: false, reason: 'Invalid FTP path' };

  const relativePath = publicUrl.slice(idx); // e.g. /visaigo/uploads/123-logo.png
  const remotePath = `${FTP_ROOT}${relativePath}`;

  const client = new Client(15000);
  try {
    await client.access(FTP_CONFIG);
    await client.remove(remotePath);
    return { deleted: true, remotePath };
  } catch (err) {
    return { deleted: false, reason: err.message };
  } finally {
    client.close();
  }
}

export async function listFtpFolder(folder = 'uploads') {
  const safeFolder = cleanSegment(folder, 'uploads');
  const remoteDir = `${FTP_ROOT}/${SUBFOLDER_ROOT}/${safeFolder}`;
  const client = new Client(15000);
  try {
    await client.access(FTP_CONFIG);
    const items = await client.list(remoteDir).catch(() => []);
    return items
      .filter((i) => !i.isDirectory)
      .map((i) => ({
        name: i.name,
        size: i.size,
        url: `${BASE_URL}/${SUBFOLDER_ROOT}/${safeFolder}/${i.name}`,
      }));
  } finally {
    client.close();
  }
}

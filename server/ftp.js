import { Readable } from 'node:stream';
import { Client } from 'basic-ftp';
import { env, ftpConfigured } from './env.js';

function ftpConfig() {
  if (!ftpConfigured()) {
    throw new Error('FTP is not configured. Set FTP_HOST, FTP_USER, FTP_PASSWORD and FTP_BASE_URL.');
  }
  return {
    host: env.ftp.host,
    user: env.ftp.user,
    password: env.ftp.password,
    secure: env.ftp.secure,
  };
}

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
  const remoteDir = `${env.ftp.root}/${env.ftp.folder}/${safeFolder}`;
  const remotePath = `${remoteDir}/${fileName}`;
  const publicUrl = `${env.ftp.baseUrl}/${env.ftp.folder}/${safeFolder}/${fileName}`;

  const client = new Client(15000);
  try {
    await client.access(ftpConfig());
    await client.ensureDir(remoteDir);
    await client.uploadFrom(Readable.from(buffer), remotePath);
    return { url: publicUrl, remotePath, fileName };
  } finally {
    client.close();
  }
}

export async function deleteFromFtp(publicUrl) {
  if (!publicUrl || !publicUrl.includes(env.ftp.folder)) {
    return { deleted: false, reason: 'Not a managed FTP URL' };
  }

  const idx = publicUrl.indexOf(`/${env.ftp.folder}/`);
  if (idx === -1) return { deleted: false, reason: 'Invalid FTP path' };

  const relativePath = publicUrl.slice(idx);
  const remotePath = `${env.ftp.root}${relativePath}`;

  const client = new Client(15000);
  try {
    await client.access(ftpConfig());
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
  const remoteDir = `${env.ftp.root}/${env.ftp.folder}/${safeFolder}`;
  const client = new Client(15000);
  try {
    await client.access(ftpConfig());
    const items = await client.list(remoteDir).catch(() => []);
    return items
      .filter((i) => !i.isDirectory)
      .map((i) => ({
        name: i.name,
        size: i.size,
        url: `${env.ftp.baseUrl}/${env.ftp.folder}/${safeFolder}/${i.name}`,
      }));
  } finally {
    client.close();
  }
}

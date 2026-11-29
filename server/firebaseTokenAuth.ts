import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const AUTHORIZED_ADMIN_EMAILS = new Set([
  'herzz@smkn2banjar-jabar.sch.id',
  'heriadi0907@gmail.com',
]);

let cachedCerts: Record<string, string> = {};
let cachedCertsExpiresAt = 0;

function resolveFirebaseProjectId(): string {
  const fromEnv = process.env.VITE_FIREBASE_PROJECT_ID?.trim() || process.env.FIREBASE_PROJECT_ID?.trim();
  if (fromEnv) return fromEnv;

  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: unknown };
    if (typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
      return parsed.projectId.trim();
    }
  } catch {
    // Ignore missing config fallback
  }
  return '';
}

function parseMaxAgeSeconds(cacheControlHeader: string | null): number {
  if (!cacheControlHeader) return 3600;
  const match = /max-age=(\d+)/i.exec(cacheControlHeader);
  if (!match) return 3600;
  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 3600;
}

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (Object.keys(cachedCerts).length > 0 && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }

  const response = await fetch(GOOGLE_CERTS_URL);
  if (!response.ok) {
    throw new Error('Gagal mengambil sertifikat publik autentikasi Firebase.');
  }

  const data = (await response.json()) as Record<string, string>;
  const maxAge = parseMaxAgeSeconds(response.headers.get('cache-control'));
  cachedCerts = data;
  cachedCertsExpiresAt = Date.now() + maxAge * 1000;
  return cachedCerts;
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
    const raw = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export interface VerifiedAdminTokenClaims {
  uid: string;
  email: string;
}

export async function verifyFirebaseAdminIdToken(
  token: string
): Promise<VerifiedAdminTokenClaims | null> {
  const projectId = resolveFirebaseProjectId();
  if (!projectId) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSeg);
  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  }>(payloadSeg);

  if (!header || !payload || header.alg !== 'RS256' || typeof header.kid !== 'string') {
    return null;
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    return null;
  }

  try {
    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerSeg}.${payloadSeg}`);
    verifier.end();
    const sigBuffer = Buffer.from(sigSeg.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
    const isSignatureValid = verifier.verify(certPem, sigBuffer);
    if (!isSignatureValid) return null;
  } catch {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) return null;
  if (typeof payload.iat !== 'number' || payload.iat > nowSeconds + 300) return null;
  if (payload.aud !== projectId) return null;
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) return null;
  if (typeof payload.sub !== 'string' || payload.sub.trim().length === 0) return null;

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  if (!payload.email_verified || !AUTHORIZED_ADMIN_EMAILS.has(email)) {
    return null;
  }

  return {
    uid: payload.sub,
    email,
  };
}

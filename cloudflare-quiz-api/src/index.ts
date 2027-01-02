export interface Env {
  DB: D1Database;
  ADMIN_EMAIL: string;
  JWT_SECRET: string;
  TURNSTILE_SECRET?: string;
  MEDIA_BUCKET?: R2Bucket;
}

const PRODUCTION_ORIGIN = 'https://antrogeopkn10.vercel.app';
const LOCAL_DEV_ORIGIN_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function isAllowedOrigin(origin: string): boolean {
  return origin === PRODUCTION_ORIGIN || LOCAL_DEV_ORIGIN_RE.test(origin);
}

const STUDENT_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7d
const VALID_SUBJECTS = new Set(['geografi', 'antropologi', 'pkn']);
const VALID_SPHERES_V6 = new Set([
  'litosfer',
  'atmosfer',
  'hidrosfer',
  'ant-bab2',
  'ant-bab3',
  'pkn-bab3',
  'pkn-bab4',
]);
const VALID_CAL_CATEGORIES = new Set(['blok_tes', 'tugas', 'ujian', 'agenda']);
const VALID_PROGRESS_STATUS = new Set(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']);

const TOKEN_TTL_SECONDS = 60 * 60 * 24; // 24h
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const isAllowed = isAllowedOrigin(origin);
  const allowOrigin = isAllowed ? origin : PRODUCTION_ORIGIN;
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Exam-Session, X-Student-Token',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (isAllowed) {
    headers['Access-Control-Allow-Credentials'] = 'true';
  }
  return headers;
}

function shouldDisableCache(request: Request): boolean {
  if (request.method !== 'GET' && request.method !== 'HEAD') return true;
  try {
    const pathname = new URL(request.url).pathname;
    return (
      pathname.startsWith('/api/auth/') ||
      pathname.startsWith('/api/student/') ||
      pathname.startsWith('/api/exam/') ||
      pathname.startsWith('/api/admin/') ||
      pathname === '/api/portal/submit' ||
      pathname.endsWith('/unlock')
    );
  } catch {
    return true;
  }
}

function jsonResponse(
  request: Request,
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  const securityHeaders: Record<string, string> = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  };
  if (shouldDisableCache(request)) {
    securityHeaders['Cache-Control'] = 'no-store';
  }
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...securityHeaders,
      ...corsHeaders(request),
      ...(extraHeaders ?? {}),
    },
  });
}

async function safeReadJson<T extends Record<string, unknown>>(
  request: Request,
  maxBytes = 256 * 1024
): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return { ok: false, status: 413, error: 'Ukuran payload melebihi batas yang diizinkan.' };
    }
  }
  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Gagal membaca isi permintaan.' };
  }
  if (encoder.encode(rawText).byteLength > maxBytes) {
    return { ok: false, status: 413, error: 'Ukuran payload melebihi batas yang diizinkan.' };
  }
  if (!rawText.trim()) {
    return { ok: true, data: {} as T };
  }
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Format JSON tidak valid.' };
    }
    return { ok: true, data: parsed as T };
  } catch {
    return { ok: false, status: 400, error: 'Format JSON tidak valid.' };
  }
}

function parseCookies(request: Request): Record<string, string> {
  const raw = request.headers.get('Cookie') ?? '';
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function makeAuthCookie(name: string, value: string, maxAgeSec: number): string {
  return `${name}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}`;
}

function clearAuthCookie(name: string): string {
  return `${name}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

async function verifyTurnstileToken(
  request: Request,
  env: Env,
  token: string | undefined
): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) return true;
  if (typeof token !== 'string' || token.trim().length < 10 || token.length > 2048) {
    return false;
  }
  const origin = request.headers.get('Origin') ?? '';
  const isLocalDev = origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:');
  const allowedHostnames = isLocalDev
    ? new Set(['localhost', '127.0.0.1', 'antrogeopkn10.vercel.app'])
    : new Set(['antrogeopkn10.vercel.app']);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token.trim(),
        remoteip: getClientIp(request),
      }),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean; hostname?: string };
    return data.success === true && Boolean(data.hostname && allowedHostnames.has(data.hostname));
  } catch {
    return false;
  }
}

async function logSystemError(
  env: Env,
  source: string,
  path: string,
  statusCode: number,
  message: string
): Promise<void> {
  try {
    await env.DB.prepare(
      `INSERT INTO system_error_logs (id, source, path, status_code, message, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
    )
      .bind(
        crypto.randomUUID(),
        source.slice(0, 40),
        path.slice(0, 120),
        statusCode,
        message.slice(0, 400),
        new Date().toISOString()
      )
      .run();
  } catch {
    // Silent to avoid recursive error logging
  }
}

const RAW_VIDEO_MAP: Record<string, string> = {
  'litosfer.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/1%20-%20Bab%204%20Dinamika%20Litosfer%20(Geografi%20Kelas%2010%20SMA).mp4',
  'atmosfer.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/2%20-%20Bab%205%20Dinamika%20Atmosfer%20(Geografi%20Kelas%2010%20SMA).mp4',
  'hidrosfer.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/3%20-%20Bab%206%20Dinamika%20Hidrosfer%20(Geografi%20Kelas%2010%20SMA).mp4',
  'ant-bab2.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/4%20-%20Bab%202%20Diferensiasi%20Sosial%20(Antropologi%20Kelas%2010%20SMA).mp4',
  'ant-bab3.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/5%20-%20Bab%203%20Stratifikasi%20Sosial%20(Antropologi%20Kelas%2010%20SMA).mp4',
  'pkn-bab3.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/6%20-%20Bab%203%20Bhinneka%20Tunggal%20Ika%20(Pendidikan%20Pancasila%20Kelas%2010%20SMA).mp4',
  'pkn-bab4.mp4': 'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output/7%20-%20Bab%204%20NKRI%20dan%20Bela%20Negara%20(Pendidikan%20Pancasila%20Kelas%2010%20SMA).mp4',
};

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function hashPassword(password: string): Promise<string> {
  const iterations = 100000;
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256)
  );
  const toHex = (arr: Uint8Array) =>
    Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  return `pbkdf2$${iterations}$${toHex(salt)}$${toHex(bits)}`;
}

function generateRandomPin(): string {
  const weakPins = new Set(['000000', '111111', '123456', '654321', '123123', '112233']);
  for (let i = 0; i < 10; i++) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const pin = String(arr[0] % 1_000_000).padStart(6, '0');
    if (!weakPins.has(pin)) return pin;
  }
  return '482917';
}

function generateExamCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => alphabet[b % alphabet.length])
    .join('');
}

async function signExamToken(assignmentId: string, secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'EXAM' })));
  const bodyB64 = base64UrlEncode(
    encoder.encode(JSON.stringify({ aid: assignmentId, iat: now, exp: now + 60 * 60 * 4 }))
  );
  const data = `${headerB64}.${bodyB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(data)));
  return `${data}.${base64UrlEncode(sig)}`;
}

async function verifyExamToken(token: string, assignmentId: string, secret: string): Promise<boolean> {
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [headerB64, bodyB64, sigB64] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(sigB64),
      encoder.encode(`${headerB64}.${bodyB64}`)
    );
    if (!ok) return false;
    const parsed = JSON.parse(decoder.decode(base64UrlDecode(bodyB64))) as {
      aid?: string;
      exp?: number;
    };
    return parsed.aid === assignmentId && Boolean(parsed.exp && parsed.exp >= Math.floor(Date.now() / 1000));
  } catch {
    return false;
  }
}

async function signStudentToken(nisn: string, secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'STUDENT' })));
  const bodyB64 = base64UrlEncode(
    encoder.encode(JSON.stringify({ nisn, role: 'student', iat: now, exp: now + STUDENT_TOKEN_TTL_SECONDS }))
  );
  const data = `${headerB64}.${bodyB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(data)));
  return `${data}.${base64UrlEncode(sig)}`;
}

async function getAuthenticatedStudentNisn(request: Request, env: Env): Promise<string | null> {
  if (!env.JWT_SECRET) return null;
  const cookies = parseCookies(request);
  const raw = (cookies.agp_student ?? request.headers.get('X-Student-Token') ?? '').trim();
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(env.JWT_SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(sigB64),
      encoder.encode(`${headerB64}.${bodyB64}`)
    );
    if (!ok) return null;
    const parsed = JSON.parse(decoder.decode(base64UrlDecode(bodyB64))) as {
      nisn?: string;
      role?: string;
      exp?: number;
    };
    if (parsed.role !== 'student' || !parsed.nisn || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed.nisn;
  } catch {
    return null;
  }
}

function inferSubjectFromSphere(sphere: string): 'geografi' | 'antropologi' | 'pkn' {
  if (sphere.startsWith('ant-')) return 'antropologi';
  if (sphere.startsWith('pkn-')) return 'pkn';
  return 'geografi';
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  // Format: pbkdf2$<iterations>$<salt_hex>$<hash_hex>
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10000 || iterations > 300000) return false;
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    expected.length * 8
  );
  return timingSafeEqual(new Uint8Array(bits), expected);
}

async function signJwt(
  payload: { sub: string; email: string; role: string },
  secret: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const bodyB64 = base64UrlEncode(
    encoder.encode(JSON.stringify({ ...payload, iat: now, exp: now + TOKEN_TTL_SECONDS }))
  );
  const data = `${headerB64}.${bodyB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(data)));
  return `${data}.${base64UrlEncode(sig)}`;
}

async function verifyJwt(
  token: string,
  secret: string
): Promise<{ sub: string; email: string; role: string } | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const ok = await crypto.subtle.verify(
    'HMAC',
    key,
    base64UrlDecode(sigB64),
    encoder.encode(`${headerB64}.${bodyB64}`)
  );
  if (!ok) return null;
  const parsed = JSON.parse(decoder.decode(base64UrlDecode(bodyB64))) as {
    sub?: string;
    email?: string;
    role?: string;
    exp?: number;
  };
  if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
  if (!parsed.sub || !parsed.email || parsed.role !== 'admin') return null;
  return { sub: parsed.sub, email: parsed.email, role: parsed.role };
}

async function requireAdmin(
  request: Request,
  env: Env
): Promise<{ ok: true; user: { sub: string; email: string } } | { ok: false }> {
  if (!env.JWT_SECRET) return { ok: false };
  const cookies = parseCookies(request);
  const auth = request.headers.get('Authorization') ?? '';
  const bearerToken = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const token = (cookies.agp_admin ?? bearerToken).trim();
  if (!token) return { ok: false };
  const verified = await verifyJwt(token, env.JWT_SECRET);
  if (!verified) return { ok: false };
  return { ok: true, user: { sub: verified.sub, email: verified.email } };
}

const MAX_STRIKES = 3;
const LOCKOUT_SECONDS = 15 * 60; // 15 minutes

function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ??
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ??
    'unknown'
  ).slice(0, 64);
}

async function checkRateLimit(
  env: Env,
  bucketKey: string
): Promise<{ blocked: boolean; retryAfterSec: number }> {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    'SELECT fail_count, locked_until FROM rate_limits WHERE bucket_key = ?1'
  )
    .bind(bucketKey)
    .first<{ fail_count: number; locked_until: number }>();
  if (row && row.locked_until > now) {
    return { blocked: true, retryAfterSec: row.locked_until - now };
  }
  return { blocked: false, retryAfterSec: 0 };
}

async function recordStrike(
  env: Env,
  bucketKey: string,
  action: string
): Promise<{ locked: boolean; failCount: number; retryAfterSec: number }> {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare(
    'SELECT fail_count, locked_until FROM rate_limits WHERE bucket_key = ?1'
  )
    .bind(bucketKey)
    .first<{ fail_count: number; locked_until: number }>();
  const baseCount = row && row.locked_until <= now && row.locked_until > 0 ? 0 : row?.fail_count ?? 0;
  const failCount = baseCount + 1;
  const locked = failCount >= MAX_STRIKES;
  const lockedUntil = locked ? now + LOCKOUT_SECONDS : 0;

  await env.DB.prepare(
    `INSERT INTO rate_limits (bucket_key, fail_count, locked_until, updated_at)
     VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT(bucket_key) DO UPDATE SET
       fail_count = excluded.fail_count,
       locked_until = excluded.locked_until,
       updated_at = excluded.updated_at`
  )
    .bind(bucketKey, failCount, lockedUntil, new Date().toISOString())
    .run();

  if (locked) {
    await writeAudit(env, null, 'anti_spam_lockout', bucketKey, { action, failCount });
  }
  return { locked, failCount, retryAfterSec: locked ? LOCKOUT_SECONDS : 0 };
}

async function clearRateLimit(env: Env, bucketKey: string): Promise<void> {
  await env.DB.prepare('DELETE FROM rate_limits WHERE bucket_key = ?1').bind(bucketKey).run();
}

async function writeAudit(
  env: Env,
  actorId: string | null,
  action: string,
  targetId: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO audit_logs (id, actor_id, action, target_id, metadata_json, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
  )
    .bind(
      crypto.randomUUID(),
      actorId,
      action,
      targetId,
      JSON.stringify(metadata),
      new Date().toISOString()
    )
    .run();
}

// ── DETERMINISTIC SHUFFLING & EXAM SESSION HELPERS ───────────────────────────

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  const rng = mulberry32(hashSeed(seedStr));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface ExamSessionRow {
  id: string;
  assignment_id: string;
  student_name: string;
  student_class: string;
  student_nisn: string;
  exam_date: string;
  session_token: string;
  device_info_json: string;
  status: 'IN_PROGRESS' | 'LOCKED' | 'SUBMITTED' | 'FORCE_SUBMITTED';
  current_section: string;
  current_question_no: number;
  answered_count: number;
  total_questions: number;
  violation_count: number;
  locked_reason: string | null;
  question_seed: string;
  allow_rebind: number;
  started_at: string;
  expires_at: string;
  last_heartbeat_at: string;
  submission_id: string | null;
}

interface RawQuestionRow {
  id: string;
  assignment_id: string;
  order_num: number;
  question_type: string;
  prompt: string;
  context_data: string | null;
  options_json: string | null;
  points: number;
}

function parseMatchingPairs(optionsJson: string | null, modelAnswer: string | null): {
  lefts: string[];
  rights: string[];
  expectedMap: Record<string, string>;
} {
  const expectedMap: Record<string, string> = {};
  if (modelAnswer && modelAnswer.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(modelAnswer) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (k.trim() && v.trim()) expectedMap[k.trim()] = v.trim();
      }
    } catch {
      // Fallback to optionsJson
    }
  }
  if (Object.keys(expectedMap).length === 0 && optionsJson) {
    try {
      const rawArr = JSON.parse(optionsJson) as unknown[];
      for (const item of rawArr) {
        if (typeof item === 'string' && item.includes('=')) {
          const [l, r] = item.split('=').map((s) => (s ?? '').trim());
          if (l && r) expectedMap[l] = r;
        } else if (item && typeof item === 'object') {
          const obj = item as { left?: string; right?: string };
          if (obj.left?.trim() && obj.right?.trim()) {
            expectedMap[obj.left.trim()] = obj.right.trim();
          }
        }
      }
    } catch {
      // ignore malformed json
    }
  }
  const lefts = Object.keys(expectedMap);
  const rights = Object.values(expectedMap);
  return { lefts, rights, expectedMap };
}

async function getShuffledQuestionsForSession(
  env: Env,
  assignmentId: string,
  questionSeed: string
): Promise<Array<Record<string, unknown>>> {
  const qs = await env.DB.prepare(
    `SELECT id, assignment_id, order_num, question_type, prompt, context_data, options_json, points
     FROM assignment_questions WHERE assignment_id = ?1 ORDER BY order_num ASC`
  )
    .bind(assignmentId)
    .all<RawQuestionRow>();

  const rows = seededShuffle(qs.results ?? [], questionSeed);
  return rows.map((row, idx) => {
    const base: Record<string, unknown> = {
      id: row.id,
      assignment_id: row.assignment_id,
      order_num: idx + 1,
      question_type: row.question_type,
      prompt: row.prompt,
      context_data: row.context_data,
      points: row.points,
    };

    if (row.question_type === 'multiple_choice') {
      let opts: string[] = [];
      try {
        opts = row.options_json ? (JSON.parse(row.options_json) as string[]) : [];
      } catch {
        opts = [];
      }
      const shuffledOpts = seededShuffle(
        opts.map((text, origIdx) => ({ text, origIdx })),
        `${questionSeed}:${row.id}`
      );
      base.options = shuffledOpts.map((o) => o.text);
    } else if (row.question_type === 'true_false') {
      base.options = ['Benar', 'Salah'];
    } else if (row.question_type === 'matching') {
      const { lefts, rights } = parseMatchingPairs(row.options_json, null);
      base.matching_lefts = seededShuffle(lefts, `${questionSeed}:${row.id}:L`);
      base.matching_rights = seededShuffle(rights, `${questionSeed}:${row.id}:R`);
    }
    return base;
  });
}

async function logSecurityEvent(
  env: Env,
  sessionId: string,
  eventType: string,
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
  durationMs: number | null = null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO exam_security_logs (id, session_id, event_type, severity, duration_ms, metadata_json, created_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
  )
    .bind(
      crypto.randomUUID(),
      sessionId,
      eventType.slice(0, 64),
      severity,
      durationMs === null ? null : Math.max(0, Math.round(durationMs)),
      JSON.stringify(metadata),
      new Date().toISOString()
    )
    .run();
}

async function getUnreadNotifications(
  env: Env,
  assignmentId: string,
  sessionId: string
): Promise<Array<Record<string, unknown>>> {
  const res = await env.DB.prepare(
    `SELECT n.id, n.assignment_id, n.target_session_id, n.type, n.message, n.require_ack, n.created_at
     FROM exam_notifications n
     LEFT JOIN exam_notification_reads r
       ON r.notification_id = n.id AND r.session_id = ?2
     WHERE n.assignment_id = ?1
       AND (n.target_session_id IS NULL OR n.target_session_id = ?2)
       AND r.notification_id IS NULL
     ORDER BY n.created_at ASC
     LIMIT 20`
  )
    .bind(assignmentId, sessionId)
    .all<Record<string, unknown>>();
  return (res.results ?? []).map((n) => ({
    id: n.id,
    assignmentId: n.assignment_id,
    targetSessionId: n.target_session_id ?? null,
    type: n.type,
    message: n.message,
    requireAck: n.require_ack === 1,
    createdAt: n.created_at,
  }));
}

async function loadSavedAnswersMap(
  env: Env,
  sessionId: string
): Promise<Record<string, number | string>> {
  const res = await env.DB.prepare(
    'SELECT question_id, answer_value FROM exam_answers WHERE session_id = ?1'
  )
    .bind(sessionId)
    .all<{ question_id: string; answer_value: string }>();
  const map: Record<string, number | string> = {};
  for (const row of res.results ?? []) {
    try {
      const parsed = JSON.parse(row.answer_value) as unknown;
      if (typeof parsed === 'number' || typeof parsed === 'string') {
        map[row.question_id] = parsed;
      } else {
        map[row.question_id] = row.answer_value;
      }
    } catch {
      map[row.question_id] = row.answer_value;
    }
  }
  return map;
}

function countAnswered(answers: Record<string, number | string>): number {
  let count = 0;
  for (const val of Object.values(answers)) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      count += 1;
    } else if (typeof val === 'string' && val.trim().length > 0) {
      count += 1;
    }
  }
  return count;
}

async function getSessionByToken(env: Env, request: Request): Promise<ExamSessionRow | null> {
  const token = (request.headers.get('X-Exam-Session') ?? '').trim();
  if (!token) return null;
  return env.DB.prepare('SELECT * FROM exam_sessions WHERE session_token = ?1')
    .bind(token)
    .first<ExamSessionRow>();
}

async function gradeAndFinalizeSession(
  env: Env,
  session: ExamSessionRow,
  finalStatus: 'SUBMITTED' | 'FORCE_SUBMITTED',
  overrideAnswers?: Record<string, number | string>
): Promise<Record<string, unknown>> {
  const assignment = await env.DB.prepare('SELECT title FROM assignments WHERE id = ?1')
    .bind(session.assignment_id)
    .first<{ title: string }>();

  const savedAnswers = await loadSavedAnswersMap(env, session.id);
  const mergedAnswers: Record<string, number | string> = { ...savedAnswers };
  if (overrideAnswers && typeof overrideAnswers === 'object') {
    for (const [k, v] of Object.entries(overrideAnswers)) {
      if (typeof v === 'number' || typeof v === 'string') {
        mergedAnswers[k] = v;
      }
    }
  }

  // Persist any final override answers into exam_answers
  if (overrideAnswers && typeof overrideAnswers === 'object') {
    const nowIso = new Date().toISOString();
    const answerStmts = Object.entries(overrideAnswers)
      .filter(([, v]) => typeof v === 'number' || typeof v === 'string')
      .map(([qid, v]) =>
        env.DB.prepare(
          `INSERT INTO exam_answers (session_id, question_id, answer_value, updated_at)
           VALUES (?1, ?2, ?3, ?4)
           ON CONFLICT(session_id, question_id) DO UPDATE SET
             answer_value = excluded.answer_value,
             updated_at = excluded.updated_at`
        ).bind(session.id, qid, JSON.stringify(v), nowIso)
      );
    if (answerStmts.length > 0) {
      await env.DB.batch(answerStmts.slice(0, 50));
    }
  }

  // If already finalized, return existing submission summary safely
  if (
    (session.status === 'SUBMITTED' || session.status === 'FORCE_SUBMITTED') &&
    session.submission_id
  ) {
    const existingSub = await env.DB.prepare(
      'SELECT id, auto_score, max_objective_score, submitted_at FROM student_submissions WHERE id = ?1'
    )
      .bind(session.submission_id)
      .first<{
        id: string;
        auto_score: number;
        max_objective_score: number;
        submitted_at: string;
      }>();
    if (existingSub) {
      return {
        ok: true,
        submissionId: existingSub.id,
        autoScore: existingSub.auto_score,
        maxObjectiveScore: existingSub.max_objective_score,
        submittedAt: existingSub.submitted_at,
        studentName: session.student_name,
        studentClass: session.student_class,
        studentNisn: session.student_nisn,
        assignmentTitle: assignment?.title ?? 'Blok Tes',
        finalStatus: session.status,
      };
    }
  }

  const qKeysRes = await env.DB.prepare(
    `SELECT q.id, q.order_num, q.prompt, q.question_type, q.options_json, q.points, k.correct_index, k.model_answer
     FROM assignment_questions q
     LEFT JOIN assignment_answer_keys k ON k.question_id = q.id
     WHERE q.assignment_id = ?1
     ORDER BY q.order_num ASC`
  )
    .bind(session.assignment_id)
    .all<{
      id: string;
      order_num: number;
      prompt: string;
      question_type: string;
      options_json: string | null;
      points: number;
      correct_index: number | null;
      model_answer: string | null;
    }>();

  // Order questions identically to how the student saw them
  const orderedQuestions = seededShuffle(qKeysRes.results ?? [], session.question_seed);

  let autoScore = 0;
  let maxObjectiveScore = 0;
  let correctCount = 0;
  let wrongCount = 0;
  const originalAnswersMap: Record<string, number | string> = { ...mergedAnswers };
  const review: Array<{
    questionId: string;
    orderNum: number;
    prompt: string;
    isCorrect: boolean;
    userAnswer: string;
    correctAnswer: string;
  }> = [];

  for (let idx = 0; idx < orderedQuestions.length; idx++) {
    const q = orderedQuestions[idx];
    const displayOrder = idx + 1;

    if (q.question_type === 'multiple_choice' && typeof q.correct_index === 'number') {
      maxObjectiveScore += q.points;
      let opts: string[] = [];
      try {
        opts = q.options_json ? (JSON.parse(q.options_json) as string[]) : [];
      } catch {
        opts = [];
      }
      const shuffledOpts = seededShuffle(
        opts.map((text, origIdx) => ({ text, origIdx })),
        `${session.question_seed}:${q.id}`
      );
      const rawPick = mergedAnswers[q.id];
      const pickedDisplay = rawPick !== undefined && rawPick !== '' ? Number(rawPick) : -1;
      const mapped =
        Number.isInteger(pickedDisplay) && pickedDisplay >= 0 && pickedDisplay < shuffledOpts.length
          ? shuffledOpts[pickedDisplay]
          : null;
      const isCorrect = mapped !== null && mapped.origIdx === q.correct_index;
      if (mapped !== null) {
        originalAnswersMap[q.id] = mapped.origIdx;
      }
      if (isCorrect) {
        autoScore += q.points;
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
      review.push({
        questionId: q.id,
        orderNum: displayOrder,
        prompt: q.prompt,
        isCorrect,
        userAnswer: mapped ? mapped.text : '(Tidak dijawab)',
        correctAnswer: opts[q.correct_index] ?? '-',
      });
    } else if (q.question_type === 'true_false' && typeof q.correct_index === 'number') {
      maxObjectiveScore += q.points;
      const opts = ['Benar', 'Salah'];
      const rawPick = mergedAnswers[q.id];
      const picked = rawPick !== undefined && rawPick !== '' ? Number(rawPick) : -1;
      const isCorrect = Number.isInteger(picked) && picked === q.correct_index;
      if (isCorrect) {
        autoScore += q.points;
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
      review.push({
        questionId: q.id,
        orderNum: displayOrder,
        prompt: q.prompt,
        isCorrect,
        userAnswer: Number.isInteger(picked) && opts[picked] ? opts[picked] : '(Tidak dijawab)',
        correctAnswer: opts[q.correct_index] ?? '-',
      });
    } else if (q.question_type === 'matching') {
      const { expectedMap } = parseMatchingPairs(q.options_json, q.model_answer);
      const keys = Object.keys(expectedMap);
      if (keys.length > 0) {
        maxObjectiveScore += q.points;
        const studentVal = mergedAnswers[q.id];
        let studentMap: Record<string, string> = {};
        if (typeof studentVal === 'string' && studentVal.trim().startsWith('{')) {
          try {
            studentMap = JSON.parse(studentVal) as Record<string, string>;
          } catch {
            studentMap = {};
          }
        }
        const matched = keys.filter(
          (k) => (studentMap[k] ?? '').trim() === (expectedMap[k] ?? '').trim()
        ).length;
        const isAllCorrect = matched === keys.length;
        const earned = Math.round((matched / keys.length) * q.points);
        autoScore += earned;
        if (isAllCorrect) correctCount += 1;
        else wrongCount += 1;
        review.push({
          questionId: q.id,
          orderNum: displayOrder,
          prompt: q.prompt,
          isCorrect: isAllCorrect,
          userAnswer: `${matched}/${keys.length} pasangan benar`,
          correctAnswer: keys.map((k) => `${k} → ${expectedMap[k]}`).join('; '),
        });
      }
    }
  }

  // Pull violation log summaries from exam_security_logs
  const logsRes = await env.DB.prepare(
    `SELECT event_type, severity, duration_ms, created_at
     FROM exam_security_logs WHERE session_id = ?1 ORDER BY created_at ASC LIMIT 50`
  )
    .bind(session.id)
    .all<{ event_type: string; severity: string; duration_ms: number | null; created_at: string }>();
  const violationLogSummary = (logsRes.results ?? []).map(
    (l) => `${l.created_at} [${l.severity}] ${l.event_type}${l.duration_ms ? ` (${l.duration_ms}ms)` : ''}`
  );

  const submissionId = crypto.randomUUID();
  const submittedAt = new Date().toISOString();
  const answeredTotal = countAnswered(mergedAnswers);

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO student_submissions (
        id, assignment_id, student_name, student_class, student_nisn, exam_date,
        cheat_violations, violation_log_json,
        answers_json, auto_score, max_objective_score, status, submitted_at
      ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'terkirim', ?12)`
    ).bind(
      submissionId,
      session.assignment_id,
      session.student_name,
      session.student_class,
      session.student_nisn,
      session.exam_date,
      session.violation_count,
      JSON.stringify(violationLogSummary),
      JSON.stringify(originalAnswersMap),
      autoScore,
      maxObjectiveScore,
      submittedAt
    ),
    env.DB.prepare(
      `UPDATE exam_sessions
       SET status = ?1, submission_id = ?2, answered_count = ?3, locked_reason = NULL, last_heartbeat_at = ?4
       WHERE id = ?5`
    ).bind(finalStatus, submissionId, answeredTotal, submittedAt, session.id),
  ]);

  return {
    ok: true,
    submissionId,
    autoScore,
    maxObjectiveScore,
    correctCount,
    wrongCount,
    totalObjective: correctCount + wrongCount,
    review,
    submittedAt,
    studentName: session.student_name,
    studentClass: session.student_class,
    studentNisn: session.student_nisn,
    assignmentTitle: assignment?.title ?? 'Blok Tes',
    finalStatus,
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    // Strict Origin enforcement on all mutating routes (OWASP CSRF / Origin defense)
    if (MUTATING_METHODS.has(request.method)) {
      const origin = request.headers.get('Origin') ?? '';
      if (!origin || !isAllowedOrigin(origin)) {
        return jsonResponse(request, { error: 'Origin tidak diizinkan.' }, 403);
      }
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // ── HEALTH ───────────────────────────────────────────────────────────────
      if (path === '/health' && request.method === 'GET') {
        return jsonResponse(request, {
          ok: true,
          service: 'antrogeopkn10-api',
          db: 'cloudflare-d1',
          supabase: false,
        });
      }

      // ── MEDIA STREAMING (R2 with safe fallback) ──────────────────────────────
      const mediaMatch = path.match(/^\/api\/media\/([a-z0-9._-]+)$/i);
      if (mediaMatch && (request.method === 'GET' || request.method === 'HEAD')) {
        const key = mediaMatch[1];
        if (env.MEDIA_BUCKET) {
          const obj = await env.MEDIA_BUCKET.get(key);
          if (obj) {
            const headers = new Headers(corsHeaders(request));
            headers.set('Content-Type', obj.httpMetadata?.contentType || 'video/mp4');
            headers.set('X-Content-Type-Options', 'nosniff');
            headers.set('Cache-Control', 'public, max-age=86400');
            headers.set('Accept-Ranges', 'bytes');
            if (request.method === 'HEAD') {
              headers.set('Content-Length', String(obj.size));
              return new Response(null, { status: 200, headers });
            }
            return new Response(obj.body, { status: 200, headers });
          }
        }
        const fallbackUrl = RAW_VIDEO_MAP[key];
        if (fallbackUrl) {
          return Response.redirect(fallbackUrl, 302);
        }
        return jsonResponse(request, { error: 'Media tidak ditemukan.' }, 404);
      }

      // ── STUDENT ACCOUNTS (NISN + PIN 4-10 digit) ─────────────────────────────
      if (path === '/api/student/register' && request.method === 'POST') {
        return jsonResponse(
          request,
          { error: 'Pendaftaran mandiri dinonaktifkan. Akun NISN & PIN awal dibagikan oleh Guru.' },
          403
        );
      }

      if (path === '/api/student/logout' && request.method === 'POST') {
        return jsonResponse(request, { ok: true }, 200, {
          'Set-Cookie': clearAuthCookie('agp_student'),
        });
      }

      if (path === '/api/student/login' && request.method === 'POST') {
        if (!env.JWT_SECRET) {
          return jsonResponse(request, { error: 'Server belum dikonfigurasi.' }, 500);
        }
        const body = (await request.json().catch(() => ({}))) as {
          nisn?: string;
          pin?: string;
          turnstileToken?: string;
        };
        const tsOk = await verifyTurnstileToken(request, env, body.turnstileToken);
        if (!tsOk) {
          return jsonResponse(
            request,
            { error: 'Verifikasi keamanan gagal. Silakan centang ulang verifikasi.' },
            403
          );
        }
        const nisn = (body.nisn ?? '').replace(/\D/g, '').trim();
        const pin = (body.pin ?? '').replace(/\D/g, '').trim();
        if (nisn.length < 4 || nisn.length > 15 || pin.length < 4 || pin.length > 10) {
          return jsonResponse(request, { error: 'NISN atau PIN tidak valid (PIN 4–10 digit).' }, 400);
        }
        const ip = getClientIp(request);
        const rateKey = `stulogin:${nisn}:${ip}`;
        const rl = await checkRateLimit(env, rateKey);
        if (rl.blocked) {
          const mins = Math.max(1, Math.ceil(rl.retryAfterSec / 60));
          return jsonResponse(
            request,
            { error: `Batas 3 kali gagal tercapai. Tunggu ${mins} menit lalu coba lagi.` },
            429
          );
        }

        const row = await env.DB.prepare(
          `SELECT nisn, full_name, class_name, pin_hash, avatar_id, must_change_pin, photo_data_url, created_at
           FROM student_accounts WHERE nisn = ?1`
        )
          .bind(nisn)
          .first<{
            nisn: string;
            full_name: string;
            class_name: string;
            pin_hash: string;
            avatar_id: string;
            must_change_pin: number;
            photo_data_url: string | null;
            created_at: string;
          }>();
        if (!row || !(await verifyPassword(pin, row.pin_hash))) {
          const strike = await recordStrike(env, rateKey, 'student_login_failed');
          if (strike.locked) {
            return jsonResponse(
              request,
              { error: '3 kali salah. Akses dikunci selama 15 menit demi keamanan.' },
              429
            );
          }
          const left = MAX_STRIKES - strike.failCount;
          return jsonResponse(
            request,
            { error: `NISN atau PIN salah. Sisa ${left} percobaan sebelum dikunci 15 menit.` },
            401
          );
        }
        await clearRateLimit(env, rateKey);
        const token = await signStudentToken(row.nisn, env.JWT_SECRET);
        return jsonResponse(
          request,
          {
            ok: true,
            token,
            profile: {
              nisn: row.nisn,
              fullName: row.full_name,
              className: row.class_name,
              avatarId: row.avatar_id,
              mustChangePin: Boolean(row.must_change_pin),
              photoDataUrl: row.photo_data_url ?? null,
              createdAt: row.created_at,
            },
          },
          200,
          { 'Set-Cookie': makeAuthCookie('agp_student', token, STUDENT_TOKEN_TTL_SECONDS) }
        );
      }

      if (path === '/api/student/me' && request.method === 'GET') {
        const nisn = await getAuthenticatedStudentNisn(request, env);
        if (!nisn) {
          return jsonResponse(request, { error: 'Sesi siswa tidak valid.' }, 401);
        }
        const profile = await env.DB.prepare(
          `SELECT nisn, full_name, class_name, avatar_id, must_change_pin, photo_data_url, created_at
           FROM student_accounts WHERE nisn = ?1`
        )
          .bind(nisn)
          .first<{
            nisn: string;
            full_name: string;
            class_name: string;
            avatar_id: string;
            must_change_pin: number;
            photo_data_url: string | null;
            created_at: string;
          }>();
        if (!profile) {
          return jsonResponse(request, { error: 'Akun siswa tidak ditemukan.' }, 404);
        }

        const [quizRes, examRes, actRes] = await Promise.all([
          env.DB.prepare(
            `SELECT id, game_id, game_title, subject_id, sphere, correct_count, wrong_count,
                    total_questions, score_percent, elapsed_ms, created_at
             FROM quiz_attempts
             WHERE student_nisn = ?1 OR (student_nisn IS NULL AND lower(trim(student_name)) = lower(trim(?2)))
             ORDER BY created_at DESC LIMIT 200`
          )
            .bind(nisn, profile.full_name)
            .all<Record<string, unknown>>(),
          env.DB.prepare(
            `SELECT s.id, s.assignment_id, a.title AS assignment_title, a.subject_id, a.sphere,
                    s.auto_score, s.max_objective_score, s.teacher_score, s.teacher_feedback,
                    s.status, s.submitted_at
             FROM student_submissions s
             LEFT JOIN assignments a ON a.id = s.assignment_id
             WHERE s.student_nisn = ?1
             ORDER BY s.submitted_at DESC LIMIT 100`
          )
            .bind(nisn)
            .all<Record<string, unknown>>(),
          env.DB.prepare(
            `SELECT id, subject_id, activity_type, item_id, item_title, progress_pct,
                    watched_seconds, duration_seconds, read_sections, total_sections, last_seen_at
             FROM student_activity_progress
             WHERE student_nisn = ?1
             ORDER BY last_seen_at DESC LIMIT 100`
          )
            .bind(nisn)
            .all<Record<string, unknown>>(),
        ]);

        return jsonResponse(request, {
          profile: {
            nisn: profile.nisn,
            fullName: profile.full_name,
            className: profile.class_name,
            avatarId: profile.avatar_id,
            mustChangePin: Boolean(profile.must_change_pin),
            photoDataUrl: profile.photo_data_url ?? null,
            createdAt: profile.created_at,
          },
          quizHistory: quizRes.results ?? [],
          examHistory: examRes.results ?? [],
          activityHistory: actRes.results ?? [],
        });
      }

      if (path === '/api/student/profile' && request.method === 'PUT') {
        const nisn = await getAuthenticatedStudentNisn(request, env);
        if (!nisn) return jsonResponse(request, { error: 'Sesi siswa tidak valid.' }, 401);
        const body = (await request.json().catch(() => ({}))) as {
          currentPin?: string;
          newPin?: string;
        };
        const currentPin = (body.currentPin ?? '').replace(/\D/g, '').trim();
        const newPin = (body.newPin ?? '').replace(/\D/g, '').trim();
        if (currentPin.length < 4 || currentPin.length > 10) {
          return jsonResponse(request, { error: 'PIN saat ini wajib diisi (4–10 digit angka).' }, 400);
        }
        if (newPin.length < 4 || newPin.length > 10) {
          return jsonResponse(request, { error: 'PIN baru harus 4–10 digit angka.' }, 400);
        }
        if (currentPin === newPin) {
          return jsonResponse(request, { error: 'PIN baru harus berbeda dari PIN sebelumnya.' }, 400);
        }
        const row = await env.DB.prepare('SELECT pin_hash FROM student_accounts WHERE nisn = ?1')
          .bind(nisn)
          .first<{ pin_hash: string }>();
        if (!row) {
          return jsonResponse(request, { error: 'Akun siswa tidak ditemukan.' }, 404);
        }
        const validCurrent = await verifyPassword(currentPin, row.pin_hash);
        if (!validCurrent) {
          return jsonResponse(request, { error: 'PIN saat ini tidak sesuai.' }, 401);
        }
        const now = new Date().toISOString();
        const newHash = await hashPassword(newPin);
        await env.DB.prepare(
          'UPDATE student_accounts SET pin_hash = ?1, must_change_pin = 0, updated_at = ?2 WHERE nisn = ?3'
        )
          .bind(newHash, now, nisn)
          .run();
        return jsonResponse(request, { ok: true, mustChangePin: false, updatedAt: now });
      }

      if (path === '/api/student/avatar' && request.method === 'PUT') {
        const nisn = await getAuthenticatedStudentNisn(request, env);
        if (!nisn) return jsonResponse(request, { error: 'Sesi siswa tidak valid.' }, 401);
        const body = (await request.json().catch(() => ({}))) as { photoDataUrl?: string | null };
        const raw = body.photoDataUrl;
        if (raw !== null && raw !== undefined) {
          if (typeof raw !== 'string') {
            return jsonResponse(request, { error: 'Format foto tidak valid.' }, 400);
          }
          if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(raw)) {
            return jsonResponse(request, { error: 'Gunakan foto berformat JPG, PNG, atau WebP.' }, 400);
          }
          if (raw.length > 95000) {
            return jsonResponse(request, { error: 'Ukuran foto terlalu besar (maksimal 70 KB).' }, 400);
          }
        }
        const now = new Date().toISOString();
        await env.DB.prepare(
          'UPDATE student_accounts SET photo_data_url = ?1, updated_at = ?2 WHERE nisn = ?3'
        )
          .bind(raw ?? null, now, nisn)
          .run();
        return jsonResponse(request, { ok: true, photoDataUrl: raw ?? null });
      }

      if (path === '/api/student/activity' && request.method === 'POST') {
        const nisn = await getAuthenticatedStudentNisn(request, env);
        if (!nisn) return jsonResponse(request, { error: 'Sesi siswa tidak valid.' }, 401);
        const body = (await request.json().catch(() => ({}))) as {
          subjectId?: string;
          activityType?: string;
          itemId?: string;
          itemTitle?: string;
          progressPct?: number;
          watchedSeconds?: number;
          durationSeconds?: number;
          readSections?: number;
          totalSections?: number;
        };
        const subjectId = body.subjectId && VALID_SUBJECTS.has(body.subjectId) ? body.subjectId : null;
        const activityType =
          body.activityType === 'video' || body.activityType === 'material' ? body.activityType : null;
        const itemId = (body.itemId ?? '').trim().slice(0, 64);
        const itemTitle = (body.itemTitle ?? '').trim().slice(0, 120);
        if (!subjectId || !activityType || !itemId || !itemTitle) {
          return jsonResponse(request, { error: 'Data aktivitas belum lengkap.' }, 400);
        }
        const pct = Math.max(0, Math.min(100, Math.round(Number(body.progressPct) || 0)));
        const watched = Math.max(0, Math.round(Number(body.watchedSeconds) || 0));
        const duration = Math.max(0, Math.round(Number(body.durationSeconds) || 0));
        const readSec = Math.max(0, Math.round(Number(body.readSections) || 0));
        const totalSec = Math.max(1, Math.round(Number(body.totalSections) || 1));
        const rowId = `${nisn}:${activityType}:${itemId}`;
        const now = new Date().toISOString();

        await env.DB.prepare(
          `INSERT INTO student_activity_progress
             (id, student_nisn, subject_id, activity_type, item_id, item_title,
              progress_pct, watched_seconds, duration_seconds, read_sections, total_sections, last_seen_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
           ON CONFLICT(id) DO UPDATE SET
             item_title = excluded.item_title,
             progress_pct = MAX(student_activity_progress.progress_pct, excluded.progress_pct),
             watched_seconds = MAX(student_activity_progress.watched_seconds, excluded.watched_seconds),
             duration_seconds = MAX(student_activity_progress.duration_seconds, excluded.duration_seconds),
             read_sections = MAX(student_activity_progress.read_sections, excluded.read_sections),
             total_sections = MAX(student_activity_progress.total_sections, excluded.total_sections),
             last_seen_at = excluded.last_seen_at`
        )
          .bind(rowId, nisn, subjectId, activityType, itemId, itemTitle, pct, watched, duration, readSec, totalSec, now)
          .run();

        return jsonResponse(request, { ok: true, lastSeenAt: now });
      }

      // ── PORTAL OVERVIEW (Progress + 2-Layer Calendar) ────────────────────────
      if (path === '/api/portal/overview' && request.method === 'GET') {
        const studentNisn = await getAuthenticatedStudentNisn(request, env);
        const [progRes, officialRes, personalRes] = await Promise.all([
          env.DB.prepare(
            `SELECT id, subject_id, chapter_code, chapter_title, status, progress_pct, current_note, sort_order, updated_at
             FROM learning_progress ORDER BY sort_order ASC`
          ).all<Record<string, unknown>>(),
          env.DB.prepare(
            `SELECT id, subject_id, title, category, event_date, event_time, description, owner_nisn, created_by, created_at
             FROM calendar_events WHERE owner_nisn IS NULL ORDER BY event_date ASC, event_time ASC`
          ).all<Record<string, unknown>>(),
          studentNisn
            ? env.DB.prepare(
                `SELECT id, subject_id, title, category, event_date, event_time, description, owner_nisn, created_by, created_at
                 FROM calendar_events WHERE owner_nisn = ?1 ORDER BY event_date ASC, event_time ASC`
              )
                .bind(studentNisn)
                .all<Record<string, unknown>>()
            : Promise.resolve({ results: [] as Record<string, unknown>[] }),
        ]);

        return jsonResponse(request, {
          progress: progRes.results ?? [],
          officialEvents: officialRes.results ?? [],
          personalEvents: personalRes.results ?? [],
        });
      }

      if (path === '/api/student/calendar' && request.method === 'POST') {
        const nisn = await getAuthenticatedStudentNisn(request, env);
        if (!nisn) return jsonResponse(request, { error: 'Silakan masuk sebagai siswa untuk menambah catatan pribadi.' }, 401);
        const body = (await request.json().catch(() => ({}))) as {
          subjectId?: string;
          title?: string;
          category?: string;
          eventDate?: string;
          eventTime?: string;
          description?: string;
        };
        const title = (body.title ?? '').trim().slice(0, 100);
        const eventDate = (body.eventDate ?? '').trim();
        const subjectId = body.subjectId && ['all', 'geografi', 'antropologi', 'pkn'].includes(body.subjectId)
          ? body.subjectId
          : 'all';
        const category = body.category && VALID_CAL_CATEGORIES.has(body.category)
          ? body.category
          : 'agenda';
        if (title.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
          return jsonResponse(request, { error: 'Judul dan tanggal (YYYY-MM-DD) wajib diisi.' }, 400);
        }
        const id = `cal-stu-${crypto.randomUUID()}`;
        const now = new Date().toISOString();
        await env.DB.prepare(
          `INSERT INTO calendar_events (id, subject_id, title, category, event_date, event_time, description, owner_nisn, created_by, created_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'student', ?9)`
        )
          .bind(
            id,
            subjectId,
            title,
            category,
            eventDate,
            (body.eventTime ?? '').trim().slice(0, 10),
            (body.description ?? '').trim().slice(0, 300),
            nisn,
            now
          )
          .run();
        return jsonResponse(request, { ok: true, id, createdAt: now }, 201);
      }

      const stuCalDelMatch = path.match(/^\/api\/student\/calendar\/([^/]+)$/);
      if (stuCalDelMatch && request.method === 'DELETE') {
        const nisn = await getAuthenticatedStudentNisn(request, env);
        if (!nisn) return jsonResponse(request, { error: 'Sesi siswa tidak valid.' }, 401);
        const id = decodeURIComponent(stuCalDelMatch[1]);
        await env.DB.prepare('DELETE FROM calendar_events WHERE id = ?1 AND owner_nisn = ?2')
          .bind(id, nisn)
          .run();
        return jsonResponse(request, { ok: true, deletedId: id });
      }

      // ── AUTH (100% Cloudflare D1 + PBKDF2 + HMAC-SHA256 JWT) ─────────────────
      if (path === '/api/auth/logout' && request.method === 'POST') {
        return jsonResponse(request, { ok: true }, 200, {
          'Set-Cookie': clearAuthCookie('agp_admin'),
        });
      }

      if (path === '/api/auth/login' && request.method === 'POST') {
        if (!env.JWT_SECRET) {
          return jsonResponse(request, { error: 'Server belum dikonfigurasi.' }, 500);
        }
        const body = (await request.json().catch(() => ({}))) as {
          email?: string;
          password?: string;
          turnstileToken?: string;
        };
        const tsOk = await verifyTurnstileToken(request, env, body.turnstileToken);
        if (!tsOk) {
          return jsonResponse(
            request,
            { error: 'Verifikasi keamanan gagal. Silakan centang ulang verifikasi.' },
            403
          );
        }
        const ip = getClientIp(request);
        const rateKey = `login:${ip}`;
        const rl = await checkRateLimit(env, rateKey);
        if (rl.blocked) {
          const mins = Math.max(1, Math.ceil(rl.retryAfterSec / 60));
          return jsonResponse(
            request,
            {
              error: `Terlalu banyak percobaan salah. Akses login diblokir sementara selama ${mins} menit.`,
            },
            429
          );
        }

        const email = (body.email ?? '').trim().toLowerCase();
        const password = body.password ?? '';
        if (!email || !password) {
          return jsonResponse(request, { error: 'Email dan kata sandi wajib diisi.' }, 400);
        }

        const admin = await env.DB.prepare(
          'SELECT id, email, password_hash, full_name FROM admin_users WHERE lower(email) = ?1'
        )
          .bind(email)
          .first<{ id: string; email: string; password_hash: string; full_name: string }>();

        if (!admin || !(await verifyPassword(password, admin.password_hash))) {
          const strike = await recordStrike(env, rateKey, 'admin_login_failed');
          if (strike.locked) {
            return jsonResponse(
              request,
              {
                error: '3 kali salah. Akses dikunci selama 15 menit demi keamanan.',
              },
              429
            );
          }
          const left = MAX_STRIKES - strike.failCount;
          return jsonResponse(
            request,
            {
              error: `Email atau kata sandi Guru tidak sesuai. Sisa ${left} percobaan sebelum terkunci 15 menit.`,
            },
            401
          );
        }

        await clearRateLimit(env, rateKey);
        const token = await signJwt(
          { sub: admin.id, email: admin.email, role: 'admin' },
          env.JWT_SECRET
        );
        await writeAudit(env, admin.id, 'admin_login', admin.id, { email: admin.email });
        return jsonResponse(
          request,
          {
            ok: true,
            token,
            user: { id: admin.id, email: admin.email, fullName: admin.full_name },
          },
          200,
          { 'Set-Cookie': makeAuthCookie('agp_admin', token, TOKEN_TTL_SECONDS) }
        );
      }

      if (path === '/api/auth/me' && request.method === 'GET') {
        const auth = await requireAdmin(request, env);
        if (!auth.ok) {
          return jsonResponse(request, { isAdmin: false, userId: null, email: null }, 200);
        }
        return jsonResponse(request, {
          isAdmin: true,
          userId: auth.user.sub,
          email: auth.user.email,
        });
      }

      if (path === '/api/auth/change-password' && request.method === 'POST') {
        const auth = await requireAdmin(request, env);
        if (!auth.ok) {
          return jsonResponse(request, { error: 'Akses ditolak. Silakan login sebagai Guru.' }, 401);
        }
        const parsedBody = await safeReadJson<{
          currentPassword?: string;
          newPassword?: string;
        }>(request, 16 * 1024);
        if (!parsedBody.ok) {
          return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
        }
        const body = parsedBody.data;
        const currentPassword = body.currentPassword ?? '';
        const newPassword = body.newPassword ?? '';
        if (!currentPassword || newPassword.length < 8) {
          return jsonResponse(
            request,
            { error: 'Kata sandi baru wajib minimal 8 karakter.' },
            400
          );
        }
        if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
          return jsonResponse(
            request,
            { error: 'Kata sandi baru wajib mengandung kombinasi huruf dan angka.' },
            400
          );
        }
        const admin = await env.DB.prepare(
          'SELECT id, password_hash FROM admin_users WHERE id = ?1'
        )
          .bind(auth.user.sub)
          .first<{ id: string; password_hash: string }>();
        if (!admin || !(await verifyPassword(currentPassword, admin.password_hash))) {
          return jsonResponse(request, { error: 'Kata sandi saat ini tidak sesuai.' }, 400);
        }
        const newHash = await hashPassword(newPassword);
        await env.DB.prepare('UPDATE admin_users SET password_hash = ?1 WHERE id = ?2')
          .bind(newHash, admin.id)
          .run();
        await writeAudit(env, admin.id, 'change_password', admin.id, { email: auth.user.email });
        return jsonResponse(request, { ok: true, message: 'Kata sandi Guru berhasil diperbarui.' });
      }

      // ── PUBLIC PORTAL & ASSIGNMENTS (Zero-Leakage) ───────────────────────────
      if (path === '/api/portal/status' && request.method === 'GET') {
        const [setting, assignmentsRes] = await Promise.all([
          env.DB.prepare(
            'SELECT key, bool_value, note, updated_at FROM portal_settings WHERE key = ?1'
          )
            .bind('global_portal_open')
            .first<{ bool_value: number; note: string | null; updated_at: string | null }>(),
          env.DB.prepare(
            `SELECT id, slug, subject_id, sphere, title, subtitle, estimated_minutes, total_points,
                    is_open, requires_token, teacher_note, opened_at, due_at, order_num, updated_at
             FROM assignments ORDER BY order_num ASC`
          ).all(),
        ]);

        return jsonResponse(request, {
          globalPortalOpen: setting ? setting.bool_value === 1 : false,
          portalNote: setting?.note ?? null,
          updatedAt: setting?.updated_at ?? null,
          assignments: (assignmentsRes.results ?? []).map((r: Record<string, unknown>) => ({
            ...r,
            is_open: r.is_open === 1,
            requires_token: r.requires_token === 1,
          })),
        });
      }

      // Public student unlock endpoint for token-protected Block Tests (2-strike anti-spam)
      const unlockMatch = path.match(/^\/api\/portal\/assignments\/([^/]+)\/unlock$/);
      if (unlockMatch && request.method === 'POST') {
        const assignmentId = decodeURIComponent(unlockMatch[1]);
        const ip = getClientIp(request);
        const rateKey = `unlock:${assignmentId}:${ip}`;
        const rl = await checkRateLimit(env, rateKey);
        if (rl.blocked) {
          const mins = Math.max(1, Math.ceil(rl.retryAfterSec / 60));
          return jsonResponse(
            request,
            {
              error: `Terlalu banyak salah token (anti-spam aktif). Tunggu ${mins} menit sebelum mencoba lagi.`,
            },
            429
          );
        }

        const body = (await request.json().catch(() => ({}))) as { token?: string };
        const submittedCode = (body.token ?? '').trim().toUpperCase();

        const [setting, assignment] = await Promise.all([
          env.DB.prepare('SELECT bool_value FROM portal_settings WHERE key = ?1')
            .bind('global_portal_open')
            .first<{ bool_value: number }>(),
          env.DB.prepare(
            'SELECT id, title, is_open, requires_token, access_token FROM assignments WHERE id = ?1'
          )
            .bind(assignmentId)
            .first<{
              id: string;
              title: string;
              is_open: number;
              requires_token: number;
              access_token: string | null;
            }>(),
        ]);

        if (!assignment || setting?.bool_value !== 1 || assignment.is_open !== 1) {
          return jsonResponse(request, { error: 'Blok Tes ini belum dibuka oleh Guru.' }, 403);
        }

        if (assignment.requires_token === 1) {
          const expected = (assignment.access_token ?? '').trim().toUpperCase();
          if (
            !expected ||
            submittedCode.length !== expected.length ||
            !timingSafeEqual(encoder.encode(submittedCode), encoder.encode(expected))
          ) {
            const strike = await recordStrike(env, rateKey, 'unlock_token_failed');
            if (strike.locked) {
              return jsonResponse(
                request,
                {
                  error: `Token salah ${MAX_STRIKES} kali! Akses dianggap spam dan diblokir sementara 15 menit.`,
                },
                429
              );
            }
            const left = MAX_STRIKES - strike.failCount;
            return jsonResponse(
              request,
              {
                error: `Token Blok Tes tidak sesuai. Sisa ${left} percobaan sebelum diblokir 15 menit.`,
              },
              403
            );
          }
        }

        await clearRateLimit(env, rateKey);

        const qs = await env.DB.prepare(
          `SELECT id, assignment_id, order_num, question_type, prompt, context_data, options_json, points
           FROM assignment_questions WHERE assignment_id = ?1 ORDER BY order_num ASC`
        )
          .bind(assignmentId)
          .all<Record<string, unknown>>();

        const questions = (qs.results ?? []).map((row) => {
          const base: Record<string, unknown> = {
            id: row.id,
            assignment_id: row.assignment_id,
            order_num: row.order_num,
            question_type: row.question_type,
            prompt: row.prompt,
            context_data: row.context_data,
            points: row.points,
          };
          if (row.question_type === 'matching') {
            const { lefts, rights } = parseMatchingPairs(
              typeof row.options_json === 'string' ? row.options_json : null,
              null
            );
            base.matching_lefts = lefts;
            base.matching_rights = seededShuffle(rights, `${assignmentId}:${String(row.id)}:R`);
          } else if (typeof row.options_json === 'string' && row.options_json) {
            try {
              base.options = JSON.parse(row.options_json);
            } catch {
              base.options = undefined;
            }
          }
          return base;
        });

        const examToken = env.JWT_SECRET ? await signExamToken(assignmentId, env.JWT_SECRET) : '';
        return jsonResponse(request, { ok: true, examToken, questions });
      }

      const qMatch = path.match(/^\/api\/portal\/assignments\/([^/]+)\/questions$/);
      if (qMatch && request.method === 'GET') {
        const assignmentId = decodeURIComponent(qMatch[1]);
        const [setting, assignment] = await Promise.all([
          env.DB.prepare('SELECT bool_value FROM portal_settings WHERE key = ?1')
            .bind('global_portal_open')
            .first<{ bool_value: number }>(),
          env.DB.prepare('SELECT id, is_open, requires_token FROM assignments WHERE id = ?1')
            .bind(assignmentId)
            .first<{ id: string; is_open: number; requires_token: number }>(),
        ]);

        // Zero-Leakage: only allow questions directly when global + assignment are open AND no token required (or Admin)
        const adminCheck = await requireAdmin(request, env);
        const isUnlocked =
          setting?.bool_value === 1 &&
          assignment?.is_open === 1 &&
          assignment?.requires_token === 0;
        if (!assignment || (!isUnlocked && !adminCheck.ok)) {
          return jsonResponse(request, { questions: [], requiresToken: assignment?.requires_token === 1 }, 200);
        }

        const qs = await env.DB.prepare(
          `SELECT id, assignment_id, order_num, question_type, prompt, context_data, options_json, points
           FROM assignment_questions WHERE assignment_id = ?1 ORDER BY order_num ASC`
        )
          .bind(assignmentId)
          .all<Record<string, unknown>>();

        const questions = (qs.results ?? []).map((row) => {
          const base: Record<string, unknown> = {
            id: row.id,
            assignment_id: row.assignment_id,
            order_num: row.order_num,
            question_type: row.question_type,
            prompt: row.prompt,
            context_data: row.context_data,
            points: row.points,
          };
          if (row.question_type === 'matching') {
            const { lefts, rights } = parseMatchingPairs(
              typeof row.options_json === 'string' ? row.options_json : null,
              null
            );
            base.matching_lefts = lefts;
            base.matching_rights = seededShuffle(rights, `${assignmentId}:${String(row.id)}:R`);
          } else if (typeof row.options_json === 'string' && row.options_json) {
            try {
              base.options = JSON.parse(row.options_json);
            } catch {
              base.options = undefined;
            }
          }
          return base;
        });
        return jsonResponse(request, { questions });
      }

      if (path === '/api/portal/submit' && request.method === 'POST') {
        const parsedBody = await safeReadJson<{
          assignmentId?: string;
          studentName?: string;
          studentClass?: string;
          studentNisn?: string;
          examDate?: string;
          cheatViolations?: number;
          violationLog?: string[];
          examToken?: string;
          answers?: Record<string, number | string>;
        }>(request, 256 * 1024);
        if (!parsedBody.ok) {
          return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
        }
        const body = parsedBody.data;
        const assignmentId = (body.assignmentId ?? '').trim();
        const studentName = (body.studentName ?? '').trim();
        const studentClass = (body.studentClass ?? '').trim();
        const studentNisn = (body.studentNisn ?? '').trim();
        const examDate = (body.examDate ?? '').trim().slice(0, 20) || new Date().toISOString().slice(0, 10);
        const cheatViolations = Math.min(Math.max(Math.round(Number(body.cheatViolations ?? 0)), 0), 50);
        const violationLogJson = JSON.stringify(
          Array.isArray(body.violationLog) ? body.violationLog.slice(0, 20).map((s) => String(s).slice(0, 200)) : []
        );
        const examToken = (body.examToken ?? '').trim();
        const answers =
          body.answers && typeof body.answers === 'object' && !Array.isArray(body.answers)
            ? body.answers
            : {};

        if (
          studentName.length < 2 ||
          studentName.length > 80 ||
          studentClass.length < 2 ||
          studentClass.length > 24 ||
          !/^\d{4,15}$/.test(studentNisn) ||
          JSON.stringify(answers).length > 100_000
        ) {
          return jsonResponse(request, { error: 'Data identitas siswa atau jawaban tidak valid.' }, 400);
        }

        const [setting, assignment] = await Promise.all([
          env.DB.prepare('SELECT bool_value FROM portal_settings WHERE key = ?1')
            .bind('global_portal_open')
            .first<{ bool_value: number }>(),
          env.DB.prepare('SELECT id, title, is_open, requires_token FROM assignments WHERE id = ?1')
            .bind(assignmentId)
            .first<{ id: string; title: string; is_open: number; requires_token: number }>(),
        ]);
        if (!assignment || setting?.bool_value !== 1 || assignment.is_open !== 1) {
          return jsonResponse(request, { error: 'Tugas ini sedang ditutup oleh Guru.' }, 403);
        }
        if (assignment.requires_token === 1 && env.JWT_SECRET) {
          const validExam = await verifyExamToken(examToken, assignmentId, env.JWT_SECRET);
          if (!validExam) {
            return jsonResponse(
              request,
              { error: 'Sesi token Blok Tes tidak valid atau sudah berakhir. Silakan masukkan token ulang.' },
              403
            );
          }
        }

        const qKeys = await env.DB.prepare(
          `SELECT q.id, q.order_num, q.prompt, q.question_type, q.options_json, q.points, k.correct_index, k.model_answer
           FROM assignment_questions q
           LEFT JOIN assignment_answer_keys k ON k.question_id = q.id
           WHERE q.assignment_id = ?1
           ORDER BY q.order_num ASC`
        )
          .bind(assignmentId)
          .all<{
            id: string;
            order_num: number;
            prompt: string;
            question_type: string;
            options_json: string | null;
            points: number;
            correct_index: number | null;
            model_answer: string | null;
          }>();

        let autoScore = 0;
        let maxObjectiveScore = 0;
        let correctCount = 0;
        let wrongCount = 0;
        const review: Array<{
          questionId: string;
          orderNum: number;
          prompt: string;
          isCorrect: boolean;
          userAnswer: string;
          correctAnswer: string;
        }> = [];

        for (const q of qKeys.results ?? []) {
          if (
            (q.question_type === 'multiple_choice' || q.question_type === 'true_false') &&
            typeof q.correct_index === 'number'
          ) {
            maxObjectiveScore += q.points;
            const opts = q.options_json
              ? (JSON.parse(q.options_json) as string[])
              : q.question_type === 'true_false'
                ? ['Benar', 'Salah']
                : [];
            const picked = Number(answers[q.id]);
            const isCorrect =
              answers[q.id] !== undefined && Number.isInteger(picked) && picked === q.correct_index;
            if (isCorrect) {
              autoScore += q.points;
              correctCount += 1;
            } else {
              wrongCount += 1;
            }
            review.push({
              questionId: q.id,
              orderNum: q.order_num,
              prompt: q.prompt,
              isCorrect,
              userAnswer:
                answers[q.id] !== undefined && Number.isInteger(picked) && opts[picked]
                  ? opts[picked]
                  : '(Tidak dijawab)',
              correctAnswer: opts[q.correct_index] ?? '-',
            });
          } else if (q.question_type === 'matching' && q.model_answer) {
            maxObjectiveScore += q.points;
            try {
              const expectedMap = JSON.parse(q.model_answer) as Record<string, string>;
              const studentVal = answers[q.id];
              const studentMap =
                typeof studentVal === 'string' && studentVal.trim().startsWith('{')
                  ? (JSON.parse(studentVal) as Record<string, string>)
                  : {};
              const keys = Object.keys(expectedMap);
              const matched = keys.filter(
                (k) => (studentMap[k] ?? '').trim() === (expectedMap[k] ?? '').trim()
              ).length;
              const isAllCorrect = keys.length > 0 && matched === keys.length;
              const earned = keys.length > 0 ? Math.round((matched / keys.length) * q.points) : 0;
              autoScore += earned;
              if (isAllCorrect) correctCount += 1;
              else wrongCount += 1;
              review.push({
                questionId: q.id,
                orderNum: q.order_num,
                prompt: q.prompt,
                isCorrect: isAllCorrect,
                userAnswer: `${matched}/${keys.length} pasangan benar`,
                correctAnswer: keys.map((k) => `${k} → ${expectedMap[k]}`).join('; '),
              });
            } catch {
              // Skip malformed matching key
            }
          }
        }

        const id = crypto.randomUUID();
        const submittedAt = new Date().toISOString();
        await env.DB.prepare(
          `INSERT INTO student_submissions (
            id, assignment_id, student_name, student_class, student_nisn, exam_date,
            cheat_violations, violation_log_json,
            answers_json, auto_score, max_objective_score, status, submitted_at
          ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'terkirim', ?12)`
        )
          .bind(
            id,
            assignmentId,
            studentName,
            studentClass,
            studentNisn,
            examDate,
            cheatViolations,
            violationLogJson,
            JSON.stringify(answers),
            autoScore,
            maxObjectiveScore,
            submittedAt
          )
          .run();

        return jsonResponse(
          request,
          {
            ok: true,
            submissionId: id,
            autoScore,
            maxObjectiveScore,
            correctCount,
            wrongCount,
            totalObjective: correctCount + wrongCount,
            review,
            submittedAt,
            studentName,
            studentClass,
            studentNisn,
            assignmentTitle: assignment.title,
          },
          201
        );
      }

      // ── PUBLIC QUIZ CONFIG, LEADERBOARD & ATTEMPTS ───────────────────────────
      if (path === '/api/config' && request.method === 'GET') {
        const [locksRes, overridesRes] = await Promise.all([
          env.DB.prepare('SELECT game_id, locked FROM quiz_locks').all<{
            game_id: string;
            locked: number;
          }>(),
          env.DB.prepare('SELECT game_id, overrides_json FROM quiz_overrides').all<{
            game_id: string;
            overrides_json: string;
          }>(),
        ]);

        const locks: Record<string, boolean> = {};
        for (const row of locksRes.results ?? []) locks[row.game_id] = row.locked === 1;

        const overrides: Record<string, unknown> = {};
        for (const row of overridesRes.results ?? []) {
          try {
            overrides[row.game_id] = JSON.parse(row.overrides_json);
          } catch {
            // Skip malformed JSON
          }
        }
        return jsonResponse(request, { locks, overrides });
      }

      if (path === '/api/leaderboard' && request.method === 'GET') {
        const gameId = url.searchParams.get('gameId')?.trim() || null;
        const limitParam = Number(url.searchParams.get('limit') ?? '20');
        const limit = Number.isFinite(limitParam) ? Math.min(Math.max(Math.round(limitParam), 1), 100) : 20;

        const stmt = gameId
          ? env.DB.prepare(
              `SELECT id, game_id, game_title, sphere, student_name, student_class, avatar_id,
                      correct_count, wrong_count, total_questions, score_percent, elapsed_ms, created_at
               FROM quiz_attempts WHERE game_id = ?1
               ORDER BY correct_count DESC, elapsed_ms ASC, created_at ASC LIMIT ?2`
            ).bind(gameId, limit)
          : env.DB.prepare(
              `SELECT id, game_id, game_title, sphere, student_name, student_class, avatar_id,
                      correct_count, wrong_count, total_questions, score_percent, elapsed_ms, created_at
               FROM quiz_attempts
               ORDER BY correct_count DESC, elapsed_ms ASC, created_at ASC LIMIT ?1`
            ).bind(limit);

        const res = await stmt.all();
        return jsonResponse(request, { attempts: res.results ?? [] });
      }

      if (path === '/api/attempts' && request.method === 'POST') {
        const parsedBody = await safeReadJson<{
          id?: string;
          gameId?: string;
          gameTitle?: string;
          subjectId?: string;
          sphere?: string;
          studentNisn?: string | null;
          studentName?: string;
          studentClass?: string | null;
          avatarId?: string;
          correctCount?: number;
          wrongCount?: number;
          totalQuestions?: number;
          scorePercent?: number;
          elapsedMs?: number;
          answersReview?: unknown[];
        }>(request, 128 * 1024);
        if (!parsedBody.ok) {
          return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
        }
        const body = parsedBody.data;
        const studentName = (body.studentName ?? '').trim();
        const sphere = body.sphere ?? '';
        const subjectId =
          typeof body.subjectId === 'string' && VALID_SUBJECTS.has(body.subjectId)
            ? body.subjectId
            : inferSubjectFromSphere(sphere);
        const tokenNisn = await getAuthenticatedStudentNisn(request, env);
        const studentNisn =
          tokenNisn ||
          (typeof body.studentNisn === 'string'
            ? body.studentNisn.replace(/\D/g, '').slice(0, 12) || null
            : null);
        const gameId = (body.gameId ?? '').trim();
        const gameTitle = (body.gameTitle ?? '').trim();
        const avatarId = (body.avatarId ?? '').trim();
        const correctCount = Number(body.correctCount);
        const wrongCount = Number(body.wrongCount);
        const totalQuestions = Number(body.totalQuestions);
        const scorePercent = Number(body.scorePercent);
        const elapsedMs = Number(body.elapsedMs);

        if (
          studentName.length < 2 ||
          studentName.length > 80 ||
          !VALID_SPHERES_V6.has(sphere) ||
          gameId.length < 2 ||
          gameId.length > 64 ||
          gameTitle.length < 2 ||
          gameTitle.length > 160 ||
          avatarId.length < 2 ||
          avatarId.length > 32 ||
          !Number.isInteger(correctCount) ||
          correctCount < 0 ||
          !Number.isInteger(wrongCount) ||
          wrongCount < 0 ||
          !Number.isInteger(totalQuestions) ||
          totalQuestions <= 0 ||
          correctCount + wrongCount > totalQuestions ||
          !Number.isInteger(scorePercent) ||
          scorePercent < 0 ||
          scorePercent > 100 ||
          !Number.isFinite(elapsedMs) ||
          elapsedMs < 0 ||
          elapsedMs > 7200000
        ) {
          return jsonResponse(request, { error: 'Payload kuis tidak valid.' }, 400);
        }

        const id =
          typeof body.id === 'string' && body.id.length >= 6 && body.id.length <= 64
            ? body.id
            : crypto.randomUUID();
        const createdAt = new Date().toISOString();
        const studentClass =
          typeof body.studentClass === 'string' ? body.studentClass.trim().slice(0, 32) || null : null;
        const reviewJson = JSON.stringify(
          Array.isArray(body.answersReview) ? body.answersReview.slice(0, 50) : []
        );

        await env.DB.prepare(
          `INSERT INTO quiz_attempts (
            id, game_id, game_title, subject_id, sphere, student_nisn, student_name, student_class, avatar_id,
            correct_count, wrong_count, total_questions, score_percent, elapsed_ms,
            answers_review_json, created_at
          ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)`
        )
          .bind(
            id,
            gameId,
            gameTitle,
            subjectId,
            sphere,
            studentNisn,
            studentName,
            studentClass,
            avatarId,
            correctCount,
            wrongCount,
            totalQuestions,
            scorePercent,
            Math.round(elapsedMs),
            reviewJson,
            createdAt
          )
          .run();

        return jsonResponse(request, { ok: true, id, createdAt }, 201);
      }

      // ── REAL-TIME EXAM SESSION ENDPOINTS (Smart Polling Free-Tier) ───────────
      if (path === '/api/exam/start' && request.method === 'POST') {
        const body = (await request.json().catch(() => ({}))) as {
          assignmentId?: string;
          studentName?: string;
          studentClass?: string;
          studentNisn?: string;
          examDate?: string;
          token?: string;
          existingSessionToken?: string;
          deviceInfo?: Record<string, unknown>;
        };

        const assignmentId = (body.assignmentId ?? '').trim();
        const studentName = (body.studentName ?? '').trim();
        const studentClass = (body.studentClass ?? '').trim();
        const studentNisn = (body.studentNisn ?? '').trim();
        const examDate =
          (body.examDate ?? '').trim().slice(0, 20) || new Date().toISOString().slice(0, 10);
        const existingSessionToken = (body.existingSessionToken ?? '').trim();
        const deviceInfoJson = JSON.stringify(body.deviceInfo ?? {}).slice(0, 1000);

        if (
          !assignmentId ||
          studentName.length < 2 ||
          studentName.length > 80 ||
          studentClass.length < 2 ||
          studentClass.length > 24 ||
          !/^\d{4,15}$/.test(studentNisn)
        ) {
          return jsonResponse(
            request,
            { error: 'Lengkapi Nama (2–80), Kelas (2–24), dan NISN (4–15 digit angka).' },
            400
          );
        }

        const [setting, assignment] = await Promise.all([
          env.DB.prepare('SELECT bool_value FROM portal_settings WHERE key = ?1')
            .bind('global_portal_open')
            .first<{ bool_value: number }>(),
          env.DB.prepare(
            'SELECT id, title, is_open, requires_token, access_token, estimated_minutes FROM assignments WHERE id = ?1'
          )
            .bind(assignmentId)
            .first<{
              id: string;
              title: string;
              is_open: number;
              requires_token: number;
              access_token: string | null;
              estimated_minutes: number;
            }>(),
        ]);

        if (!assignment || setting?.bool_value !== 1 || assignment.is_open !== 1) {
          return jsonResponse(request, { error: 'Blok Tes ini belum dibuka oleh Guru.' }, 403);
        }

        const existing = await env.DB.prepare(
          `SELECT * FROM exam_sessions
           WHERE assignment_id = ?1 AND student_nisn = ?2
           ORDER BY started_at DESC LIMIT 1`
        )
          .bind(assignmentId, studentNisn)
          .first<ExamSessionRow>();

        const nowIso = new Date().toISOString();

        // Check existing session for this NISN + Assignment
        if (existing) {
          if (existing.status === 'SUBMITTED' || existing.status === 'FORCE_SUBMITTED') {
            return jsonResponse(
              request,
              {
                error:
                  'NISN ini sudah menyelesaikan dan mengirim Blok Tes ini. Hubungi Guru jika ada kendala.',
              },
              409
            );
          }

          const isMatchingToken =
            existingSessionToken.length > 0 &&
            existingSessionToken.length === existing.session_token.length &&
            timingSafeEqual(
              encoder.encode(existingSessionToken),
              encoder.encode(existing.session_token)
            );

          if (isMatchingToken) {
            // Seamless resume (refresh / reconnect)
            await env.DB.prepare(
              'UPDATE exam_sessions SET last_heartbeat_at = ?1 WHERE id = ?2'
            )
              .bind(nowIso, existing.id)
              .run();
            const [questions, answers, notifications] = await Promise.all([
              getShuffledQuestionsForSession(env, assignmentId, existing.question_seed),
              loadSavedAnswersMap(env, existing.id),
              getUnreadNotifications(env, assignmentId, existing.id),
            ]);
            return jsonResponse(request, {
              ok: true,
              resumed: true,
              serverNow: nowIso,
              session: {
                id: existing.id,
                assignmentId: existing.assignment_id,
                sessionToken: existing.session_token,
                status: existing.status,
                lockedReason: existing.locked_reason,
                violationCount: existing.violation_count,
                currentQuestionNo: existing.current_question_no,
                answeredCount: existing.answered_count,
                totalQuestions: questions.length,
                startedAt: existing.started_at,
                expiresAt: existing.expires_at,
                studentName: existing.student_name,
                studentClass: existing.student_class,
                studentNisn: existing.student_nisn,
                examDate: existing.exam_date,
              },
              questions,
              answers,
              notifications,
            });
          }

          if (existing.allow_rebind === 1) {
            // Teacher approved device switch
            const newToken = crypto.randomUUID();
            await env.DB.prepare(
              `UPDATE exam_sessions
               SET session_token = ?1, allow_rebind = 0, device_info_json = ?2, last_heartbeat_at = ?3
               WHERE id = ?4`
            )
              .bind(newToken, deviceInfoJson, nowIso, existing.id)
              .run();
            await logSecurityEvent(env, existing.id, 'DEVICE_REBOUND', 'LOW', null, {
              note: 'Perangkat diganti atas izin Guru',
            });
            const [questions, answers, notifications] = await Promise.all([
              getShuffledQuestionsForSession(env, assignmentId, existing.question_seed),
              loadSavedAnswersMap(env, existing.id),
              getUnreadNotifications(env, assignmentId, existing.id),
            ]);
            return jsonResponse(request, {
              ok: true,
              resumed: true,
              rebound: true,
              serverNow: nowIso,
              session: {
                id: existing.id,
                assignmentId: existing.assignment_id,
                sessionToken: newToken,
                status: existing.status,
                lockedReason: existing.locked_reason,
                violationCount: existing.violation_count,
                currentQuestionNo: existing.current_question_no,
                answeredCount: existing.answered_count,
                totalQuestions: questions.length,
                startedAt: existing.started_at,
                expiresAt: existing.expires_at,
                studentName: existing.student_name,
                studentClass: existing.student_class,
                studentNisn: existing.student_nisn,
                examDate: existing.exam_date,
              },
              questions,
              answers,
              notifications,
            });
          }

          // Duplicate device attempt blocked & logged!
          await logSecurityEvent(env, existing.id, 'DUPLICATE_LOGIN', 'CRITICAL', null, {
            attemptedIp: getClientIp(request),
            attemptedName: studentName,
          });
          return jsonResponse(
            request,
            {
              error:
                'NISN ini sedang aktif di perangkat lain. Hubungi Guru pengawas untuk reset perangkat jika perlu pindah HP.',
            },
            409
          );
        }

        // New session: validate Block Test token with 2-strike anti-spam limiter
        if (assignment.requires_token === 1) {
          const ip = getClientIp(request);
          const rateKey = `unlock:${assignmentId}:${ip}`;
          const rl = await checkRateLimit(env, rateKey);
          if (rl.blocked) {
            const mins = Math.max(1, Math.ceil(rl.retryAfterSec / 60));
            return jsonResponse(
              request,
              {
                error: `Terlalu banyak salah token (anti-spam aktif). Tunggu ${mins} menit sebelum mencoba lagi.`,
              },
              429
            );
          }

          const submittedCode = (body.token ?? '').trim().toUpperCase();
          const expected = (assignment.access_token ?? '').trim().toUpperCase();
          if (
            !expected ||
            submittedCode.length !== expected.length ||
            !timingSafeEqual(encoder.encode(submittedCode), encoder.encode(expected))
          ) {
            const strike = await recordStrike(env, rateKey, 'exam_start_token_failed');
            if (strike.locked) {
              return jsonResponse(
                request,
                {
                  error: `Token salah ${MAX_STRIKES} kali! Akses dianggap spam dan diblokir sementara 15 menit.`,
                },
                429
              );
            }
            const left = MAX_STRIKES - strike.failCount;
            return jsonResponse(
              request,
              {
                error: `Token Blok Tes tidak sesuai. Sisa ${left} percobaan sebelum diblokir 15 menit.`,
              },
              403
            );
          }
          await clearRateLimit(env, rateKey);
        }

        const questionSeed = `${assignmentId}:${studentNisn}`;
        const questions = await getShuffledQuestionsForSession(env, assignmentId, questionSeed);
        const sessionId = crypto.randomUUID();
        const sessionToken = crypto.randomUUID();
        const durationMs = Math.max(5, Number(assignment.estimated_minutes || 35)) * 60 * 1000;
        const expiresAt = new Date(Date.now() + durationMs).toISOString();

        await env.DB.prepare(
          `INSERT INTO exam_sessions (
            id, assignment_id, student_name, student_class, student_nisn, exam_date,
            session_token, device_info_json, status, current_section, current_question_no,
            answered_count, total_questions, violation_count, question_seed, allow_rebind,
            started_at, expires_at, last_heartbeat_at
          ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'IN_PROGRESS', 'Bagian 1', 1, 0, ?9, 0, ?10, 0, ?11, ?12, ?11)`
        )
          .bind(
            sessionId,
            assignmentId,
            studentName,
            studentClass,
            studentNisn,
            examDate,
            sessionToken,
            deviceInfoJson,
            questions.length,
            questionSeed,
            nowIso,
            expiresAt
          )
          .run();

        await logSecurityEvent(env, sessionId, 'SESSION_STARTED', 'LOW', null, {
          studentClass,
          totalQuestions: questions.length,
        });

        const notifications = await getUnreadNotifications(env, assignmentId, sessionId);
        return jsonResponse(
          request,
          {
            ok: true,
            resumed: false,
            serverNow: nowIso,
            session: {
              id: sessionId,
              assignmentId,
              sessionToken,
              status: 'IN_PROGRESS',
              lockedReason: null,
              violationCount: 0,
              currentQuestionNo: 1,
              answeredCount: 0,
              totalQuestions: questions.length,
              startedAt: nowIso,
              expiresAt,
              studentName,
              studentClass,
              studentNisn,
              examDate,
            },
            questions,
            answers: {},
            notifications,
          },
          201
        );
      }

      if (path === '/api/exam/heartbeat' && request.method === 'POST') {
        const session = await getSessionByToken(env, request);
        if (!session) {
          return jsonResponse(request, { error: 'Sesi ujian tidak ditemukan.' }, 401);
        }

        const nowMs = Date.now();
        const nowIso = new Date(nowMs).toISOString();

        if (
          (session.status === 'IN_PROGRESS' || session.status === 'LOCKED') &&
          nowMs >= Date.parse(session.expires_at)
        ) {
          const receipt = await gradeAndFinalizeSession(env, session, 'SUBMITTED');
          await logSecurityEvent(env, session.id, 'AUTO_SUBMITTED_TIMEOUT', 'LOW', null, {});
          return jsonResponse(request, {
            ok: true,
            status: 'SUBMITTED',
            autoSubmitted: true,
            serverNow: nowIso,
            receipt,
            notifications: [],
          });
        }

        if (session.status === 'SUBMITTED' || session.status === 'FORCE_SUBMITTED') {
          const receipt = await gradeAndFinalizeSession(env, session, session.status);
          return jsonResponse(request, {
            ok: true,
            status: session.status,
            autoSubmitted: session.status === 'FORCE_SUBMITTED',
            serverNow: nowIso,
            receipt,
            notifications: [],
          });
        }

        const body = (await request.json().catch(() => ({}))) as {
          currentSection?: string;
          currentQuestionNo?: number;
          answeredCount?: number;
          isFullscreen?: boolean;
        };
        const currentSection = (body.currentSection ?? session.current_section ?? 'Bagian 1').slice(
          0,
          50
        );
        const currentQuestionNo = Math.max(
          1,
          Math.min(500, Math.round(Number(body.currentQuestionNo ?? session.current_question_no ?? 1)))
        );
        const answeredCount = Math.max(
          0,
          Math.min(500, Math.round(Number(body.answeredCount ?? session.answered_count ?? 0)))
        );

        await env.DB.prepare(
          `UPDATE exam_sessions
           SET last_heartbeat_at = ?1, current_section = ?2, current_question_no = ?3, answered_count = ?4
           WHERE id = ?5`
        )
          .bind(nowIso, currentSection, currentQuestionNo, answeredCount, session.id)
          .run();

        const notifications = await getUnreadNotifications(env, session.assignment_id, session.id);
        return jsonResponse(request, {
          ok: true,
          status: session.status,
          lockedReason: session.locked_reason,
          violationCount: session.violation_count,
          serverNow: nowIso,
          expiresAt: session.expires_at,
          notifications,
        });
      }

      if (path === '/api/exam/answer' && request.method === 'PUT') {
        const session = await getSessionByToken(env, request);
        if (!session) {
          return jsonResponse(request, { error: 'Sesi ujian tidak valid.' }, 401);
        }
        if (session.status !== 'IN_PROGRESS') {
          return jsonResponse(
            request,
            { error: 'Sesi sedang terkunci atau sudah selesai.' },
            403
          );
        }
        if (Date.now() >= Date.parse(session.expires_at)) {
          return jsonResponse(request, { error: 'Waktu ujian telah habis.' }, 403);
        }

        const parsedBody = await safeReadJson<{
          questionId?: string;
          answerValue?: number | string;
          currentQuestionNo?: number;
        }>(request, 64 * 1024);
        if (!parsedBody.ok) {
          return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
        }
        const body = parsedBody.data;
        const questionId = (body.questionId ?? '').trim().slice(0, 64);
        if (!questionId) {
          return jsonResponse(request, { error: 'questionId wajib diisi.' }, 400);
        }
        const nowIso = new Date().toISOString();
        const safeVal =
          typeof body.answerValue === 'number'
            ? body.answerValue
            : typeof body.answerValue === 'string'
              ? body.answerValue.slice(0, 10000)
              : '';
        const serializedVal = JSON.stringify(safeVal);

        await env.DB.prepare(
          `INSERT INTO exam_answers (session_id, question_id, answer_value, updated_at)
           VALUES (?1, ?2, ?3, ?4)
           ON CONFLICT(session_id, question_id) DO UPDATE SET
             answer_value = excluded.answer_value,
             updated_at = excluded.updated_at`
        )
          .bind(session.id, questionId, serializedVal, nowIso)
          .run();

        const countRow = await env.DB.prepare(
          `SELECT COUNT(*) AS cnt FROM exam_answers
           WHERE session_id = ?1 AND answer_value != '""' AND answer_value != ''`
        )
          .bind(session.id)
          .first<{ cnt: number }>();

        const qNo = Math.max(
          1,
          Math.round(Number(body.currentQuestionNo ?? session.current_question_no ?? 1))
        );
        await env.DB.prepare(
          `UPDATE exam_sessions SET answered_count = ?1, current_question_no = ?2, last_heartbeat_at = ?3 WHERE id = ?4`
        )
          .bind(countRow?.cnt ?? session.answered_count, qNo, nowIso, session.id)
          .run();

        return jsonResponse(request, { ok: true, savedAt: nowIso, answeredCount: countRow?.cnt ?? 0 });
      }

      if (path === '/api/exam/violation' && request.method === 'POST') {
        const session = await getSessionByToken(env, request);
        if (!session) {
          return jsonResponse(request, { error: 'Sesi ujian tidak valid.' }, 401);
        }
        if (session.status === 'SUBMITTED' || session.status === 'FORCE_SUBMITTED') {
          return jsonResponse(request, {
            ok: true,
            status: session.status,
            violationCount: session.violation_count,
          });
        }

        const body = (await request.json().catch(() => ({}))) as {
          eventType?: string;
          severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
          durationMs?: number | null;
          metadata?: Record<string, unknown>;
        };
        const eventType = (body.eventType ?? 'TAB_SWITCH').slice(0, 64);
        const validSev = new Set(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
        const severity = (
          validSev.has(String(body.severity)) ? String(body.severity) : 'HIGH'
        ) as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
        const durationMs =
          typeof body.durationMs === 'number' && Number.isFinite(body.durationMs)
            ? body.durationMs
            : null;

        await logSecurityEvent(env, session.id, eventType, severity, durationMs, body.metadata ?? {});

        let newCount = session.violation_count;
        let nextStatus = session.status;
        let nextLockedReason = session.locked_reason;

        if (severity === 'HIGH' || severity === 'CRITICAL') {
          newCount = session.violation_count + 1;
          if (newCount >= 3 && session.status === 'IN_PROGRESS') {
            nextStatus = 'LOCKED';
            nextLockedReason =
              'Terkunci otomatis: mencapai 3 pelanggaran keamanan. Temui Guru pengawas untuk klarifikasi dan pembukaan kunci.';
            await logSecurityEvent(env, session.id, 'LOCKED_BY_SYSTEM', 'CRITICAL', null, {
              triggerEvent: eventType,
              violationCount: newCount,
            });
          }
          await env.DB.prepare(
            `UPDATE exam_sessions
             SET violation_count = ?1, status = ?2, locked_reason = ?3, last_heartbeat_at = ?4
             WHERE id = ?5`
          )
            .bind(newCount, nextStatus, nextLockedReason, new Date().toISOString(), session.id)
            .run();
        }

        return jsonResponse(request, {
          ok: true,
          violationCount: newCount,
          status: nextStatus,
          lockedReason: nextLockedReason,
        });
      }

      const ackMatch = path.match(/^\/api\/exam\/notifications\/([^/]+)\/ack$/);
      if (ackMatch && request.method === 'POST') {
        const session = await getSessionByToken(env, request);
        if (!session) {
          return jsonResponse(request, { error: 'Sesi ujian tidak valid.' }, 401);
        }
        const nid = decodeURIComponent(ackMatch[1]);
        await env.DB.prepare(
          `INSERT OR IGNORE INTO exam_notification_reads (notification_id, session_id, read_at)
           VALUES (?1, ?2, ?3)`
        )
          .bind(nid, session.id, new Date().toISOString())
          .run();
        return jsonResponse(request, { ok: true, notificationId: nid });
      }

      if (path === '/api/exam/submit' && request.method === 'POST') {
        const session = await getSessionByToken(env, request);
        if (!session) {
          return jsonResponse(request, { error: 'Sesi ujian tidak valid.' }, 401);
        }
        if (session.status === 'LOCKED') {
          return jsonResponse(
            request,
            {
              error:
                'Sesi ujian sedang terkunci. Minta Guru pengawas membuka kunci atau melakukan Akhiri Paksa.',
            },
            403
          );
        }
        const body = (await request.json().catch(() => ({}))) as {
          answers?: Record<string, number | string>;
        };
        const receipt = await gradeAndFinalizeSession(env, session, 'SUBMITTED', body.answers);
        return jsonResponse(request, receipt, 200);
      }

      // ── ADMIN-ONLY ROUTES (Cloudflare HMAC JWT) ──────────────────────────────
      if (path.startsWith('/api/admin/')) {
        const auth = await requireAdmin(request, env);
        if (!auth.ok) {
          return jsonResponse(request, { error: 'Akses ditolak. Silakan login sebagai Guru.' }, 401);
        }

        if (path === '/api/admin/portal/global' && request.method === 'POST') {
          const parsedBody = await safeReadJson<{ isOpen?: boolean; note?: string | null }>(
            request,
            16 * 1024
          );
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const isOpen = Boolean(body.isOpen);
          const safeNote = typeof body.note === 'string' ? body.note.trim().slice(0, 500) || null : null;
          const now = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO portal_settings (key, bool_value, note, updated_at)
             VALUES ('global_portal_open', ?1, ?2, ?3)
             ON CONFLICT(key) DO UPDATE SET bool_value = excluded.bool_value, note = excluded.note, updated_at = excluded.updated_at`
          )
            .bind(isOpen ? 1 : 0, safeNote, now)
            .run();
          await writeAudit(env, auth.user.sub, 'toggle_global_portal', 'global_portal_open', {
            isOpen,
            note: safeNote,
          });
          return jsonResponse(request, { ok: true, globalPortalOpen: isOpen, updatedAt: now });
        }

        if (path === '/api/admin/assignments' && request.method === 'GET') {
          const res = await env.DB.prepare(
            `SELECT id, slug, subject_id, sphere, title, subtitle, estimated_minutes, total_points,
                    is_open, requires_token, access_token, teacher_note, opened_at, due_at, order_num, updated_at
             FROM assignments ORDER BY order_num ASC`
          ).all<Record<string, unknown>>();
          return jsonResponse(request, {
            assignments: (res.results ?? []).map((r) => ({
              ...r,
              is_open: r.is_open === 1,
              requires_token: r.requires_token === 1,
            })),
          });
        }

        const tokenMatch = path.match(/^\/api\/admin\/assignments\/([^/]+)\/token$/);
        if (tokenMatch && request.method === 'POST') {
          const assignmentId = decodeURIComponent(tokenMatch[1]);
          const body = (await request.json().catch(() => ({}))) as {
            accessToken?: string;
            rotate?: boolean;
            requiresToken?: boolean;
          };
          const now = new Date().toISOString();
          let nextToken: string | undefined;
          if (body.rotate) {
            nextToken = generateExamCode();
          } else if (typeof body.accessToken === 'string' && body.accessToken.trim().length >= 4) {
            nextToken = body.accessToken
              .trim()
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, '')
              .slice(0, 12);
          }

          if (nextToken && typeof body.requiresToken === 'boolean') {
            await env.DB.prepare(
              `UPDATE assignments SET access_token = ?1, requires_token = ?2, updated_at = ?3 WHERE id = ?4`
            )
              .bind(nextToken, body.requiresToken ? 1 : 0, now, assignmentId)
              .run();
          } else if (nextToken) {
            await env.DB.prepare(
              `UPDATE assignments SET access_token = ?1, updated_at = ?2 WHERE id = ?3`
            )
              .bind(nextToken, now, assignmentId)
              .run();
          } else if (typeof body.requiresToken === 'boolean') {
            await env.DB.prepare(
              `UPDATE assignments SET requires_token = ?1, updated_at = ?2 WHERE id = ?3`
            )
              .bind(body.requiresToken ? 1 : 0, now, assignmentId)
              .run();
          }

          const updated = await env.DB.prepare(
            `SELECT id, access_token, requires_token FROM assignments WHERE id = ?1`
          )
            .bind(assignmentId)
            .first<{ id: string; access_token: string | null; requires_token: number }>();
          await writeAudit(env, auth.user.sub, 'update_assignment_token', assignmentId, {
            rotated: Boolean(body.rotate),
            requiresToken: updated?.requires_token === 1,
          });
          return jsonResponse(request, {
            ok: true,
            assignmentId,
            accessToken: updated?.access_token ?? null,
            requiresToken: updated?.requires_token === 1,
          });
        }

        // Admin Block Test Timer & Settings Update
        const settingsMatch = path.match(/^\/api\/admin\/assignments\/([^/]+)\/settings$/);
        if (settingsMatch && request.method === 'PUT') {
          const assignmentId = decodeURIComponent(settingsMatch[1]);
          const parsedBody = await safeReadJson<{
            estimatedMinutes?: number;
            teacherNote?: string | null;
          }>(request, 16 * 1024);
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const mins = Math.min(Math.max(Math.round(Number(body.estimatedMinutes ?? 35)), 5), 180);
          const safeTeacherNote =
            typeof body.teacherNote === 'string' ? body.teacherNote.trim().slice(0, 1000) || null : null;
          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE assignments SET estimated_minutes = ?1, teacher_note = ?2, updated_at = ?3 WHERE id = ?4`
          )
            .bind(mins, safeTeacherNote, now, assignmentId)
            .run();
          await writeAudit(env, auth.user.sub, 'update_assignment_timer', assignmentId, {
            estimatedMinutes: mins,
          });
          return jsonResponse(request, { ok: true, assignmentId, estimatedMinutes: mins });
        }

        // Admin Block Test Question Editor (CRUD)
        const adminQsMatch = path.match(/^\/api\/admin\/assignments\/([^/]+)\/questions$/);
        if (adminQsMatch && request.method === 'GET') {
          const assignmentId = decodeURIComponent(adminQsMatch[1]);
          const res = await env.DB.prepare(
            `SELECT q.id, q.assignment_id, q.order_num, q.question_type, q.prompt, q.context_data,
                    q.options_json, q.points, k.correct_index, k.model_answer
             FROM assignment_questions q
             LEFT JOIN assignment_answer_keys k ON k.question_id = q.id
             WHERE q.assignment_id = ?1
             ORDER BY q.order_num ASC`
          )
            .bind(assignmentId)
            .all<Record<string, unknown>>();
          const questions = (res.results ?? []).map((r) => ({
            id: r.id,
            assignmentId: r.assignment_id,
            orderNum: r.order_num,
            questionType: r.question_type,
            prompt: r.prompt,
            contextData: r.context_data ?? '',
            options:
              typeof r.options_json === 'string' && r.options_json
                ? JSON.parse(r.options_json)
                : ['', '', '', ''],
            points: r.points,
            correctIndex: typeof r.correct_index === 'number' ? r.correct_index : 0,
            modelAnswer: r.model_answer ?? '',
          }));
          return jsonResponse(request, { questions });
        }

        if (adminQsMatch && request.method === 'POST') {
          const assignmentId = decodeURIComponent(adminQsMatch[1]);
          const parsedBody = await safeReadJson<{
            questionType?: 'multiple_choice' | 'true_false' | 'matching' | 'short_analysis' | 'essay';
            prompt?: string;
            contextData?: string;
            options?: string[];
            points?: number;
            correctIndex?: number;
            modelAnswer?: string;
          }>(request, 64 * 1024);
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const prompt = (body.prompt ?? '').trim();
          if (!prompt) {
            return jsonResponse(request, { error: 'Pertanyaan wajib diisi.' }, 400);
          }
          const validTypes = new Set(['multiple_choice', 'true_false', 'matching', 'short_analysis', 'essay']);
          const qType = validTypes.has(String(body.questionType)) ? String(body.questionType) : 'multiple_choice';
          if (qType === 'multiple_choice') {
            const cleanedOpts = (body.options ?? []).map((o) => String(o).trim()).filter(Boolean);
            if (cleanedOpts.length < 5) {
              return jsonResponse(
                request,
                { error: 'Soal Pilihan Ganda Blok Tes wajib memiliki tepat 5 pilihan jawaban (A–E).' },
                400
              );
            }
          }
          const countRow = await env.DB.prepare(
            'SELECT COALESCE(MAX(order_num), 0) AS max_ord FROM assignment_questions WHERE assignment_id = ?1'
          )
            .bind(assignmentId)
            .first<{ max_ord: number }>();
          const orderNum = (countRow?.max_ord ?? 0) + 1;
          const qid = crypto.randomUUID();
          const optionsJson =
            qType === 'multiple_choice'
              ? JSON.stringify((body.options ?? []).slice(0, 5))
              : qType === 'true_false'
                ? JSON.stringify(['Benar', 'Salah'])
                : qType === 'matching'
                  ? JSON.stringify((body.options ?? []).slice(0, 10))
                  : null;
          const points = Math.min(Math.max(Math.round(Number(body.points ?? 10)), 1), 100);
          const correctIdx =
            qType === 'multiple_choice' || qType === 'true_false'
              ? Number(body.correctIndex ?? 0)
              : null;
          const modelAns =
            qType === 'matching' || qType === 'short_analysis' || qType === 'essay'
              ? body.modelAnswer?.trim() || null
              : null;

          await env.DB.batch([
            env.DB.prepare(
              `INSERT INTO assignment_questions (id, assignment_id, order_num, question_type, prompt, context_data, options_json, points)
               VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
            ).bind(
              qid,
              assignmentId,
              orderNum,
              qType,
              prompt,
              body.contextData?.trim() || null,
              optionsJson,
              points
            ),
            env.DB.prepare(
              `INSERT INTO assignment_answer_keys (question_id, correct_index, model_answer)
               VALUES (?1, ?2, ?3)`
            ).bind(qid, correctIdx, modelAns),
          ]);
          await writeAudit(env, auth.user.sub, 'add_block_test_question', qid, { assignmentId, qType });
          return jsonResponse(request, { ok: true, id: qid, orderNum }, 201);
        }

        const adminQItemMatch = path.match(/^\/api\/admin\/assignments\/([^/]+)\/questions\/([^/]+)$/);
        if (adminQItemMatch && request.method === 'PUT') {
          const assignmentId = decodeURIComponent(adminQItemMatch[1]);
          const qid = decodeURIComponent(adminQItemMatch[2]);
          const parsedBody = await safeReadJson<{
            questionType?: 'multiple_choice' | 'true_false' | 'matching' | 'short_analysis' | 'essay';
            prompt?: string;
            contextData?: string;
            options?: string[];
            points?: number;
            correctIndex?: number;
            modelAnswer?: string;
          }>(request, 64 * 1024);
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const validTypes = new Set(['multiple_choice', 'true_false', 'matching', 'short_analysis', 'essay']);
          const qType = validTypes.has(String(body.questionType)) ? String(body.questionType) : 'multiple_choice';
          if (qType === 'multiple_choice') {
            const cleanedOpts = (body.options ?? []).map((o) => String(o).trim()).filter(Boolean);
            if (cleanedOpts.length < 5) {
              return jsonResponse(
                request,
                { error: 'Soal Pilihan Ganda Blok Tes wajib memiliki tepat 5 pilihan jawaban (A–E).' },
                400
              );
            }
          }
          const optionsJson =
            qType === 'multiple_choice'
              ? JSON.stringify((body.options ?? []).slice(0, 5))
              : qType === 'true_false'
                ? JSON.stringify(['Benar', 'Salah'])
                : qType === 'matching'
                  ? JSON.stringify((body.options ?? []).slice(0, 10))
                  : null;
          const points = Math.min(Math.max(Math.round(Number(body.points ?? 10)), 1), 100);
          const correctIdx =
            qType === 'multiple_choice' || qType === 'true_false'
              ? Number(body.correctIndex ?? 0)
              : null;
          const modelAns =
            qType === 'matching' || qType === 'short_analysis' || qType === 'essay'
              ? body.modelAnswer?.trim() || null
              : null;

          await env.DB.batch([
            env.DB.prepare(
              `UPDATE assignment_questions
               SET question_type = ?1, prompt = ?2, context_data = ?3, options_json = ?4, points = ?5
               WHERE id = ?6 AND assignment_id = ?7`
            ).bind(
              qType,
              (body.prompt ?? '').trim(),
              body.contextData?.trim() || null,
              optionsJson,
              points,
              qid,
              assignmentId
            ),
            env.DB.prepare(
              `INSERT INTO assignment_answer_keys (question_id, correct_index, model_answer)
               VALUES (?1, ?2, ?3)
               ON CONFLICT(question_id) DO UPDATE SET
                 correct_index = excluded.correct_index,
                 model_answer = excluded.model_answer`
            ).bind(qid, correctIdx, modelAns),
          ]);
          await writeAudit(env, auth.user.sub, 'edit_block_test_question', qid, { assignmentId, qType });
          return jsonResponse(request, { ok: true, id: qid });
        }

        if (adminQItemMatch && request.method === 'DELETE') {
          const assignmentId = decodeURIComponent(adminQItemMatch[1]);
          const qid = decodeURIComponent(adminQItemMatch[2]);
          await env.DB.batch([
            env.DB.prepare('DELETE FROM assignment_answer_keys WHERE question_id = ?1').bind(qid),
            env.DB.prepare(
              'DELETE FROM assignment_questions WHERE id = ?1 AND assignment_id = ?2'
            ).bind(qid, assignmentId),
          ]);
          await writeAudit(env, auth.user.sub, 'delete_block_test_question', qid, { assignmentId });
          return jsonResponse(request, { ok: true, deletedId: qid });
        }

        const toggleMatch = path.match(/^\/api\/admin\/assignments\/([^/]+)\/toggle$/);
        if (toggleMatch && request.method === 'POST') {
          const assignmentId = decodeURIComponent(toggleMatch[1]);
          const parsedBody = await safeReadJson<{ isOpen?: boolean; note?: string | null }>(
            request,
            16 * 1024
          );
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const isOpen = Boolean(body.isOpen);
          const safeNote = typeof body.note === 'string' ? body.note.trim().slice(0, 1000) || null : null;
          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE assignments
             SET is_open = ?1,
                 teacher_note = ?2,
                 opened_at = CASE WHEN ?1 = 1 THEN COALESCE(opened_at, ?3) ELSE opened_at END,
                 updated_at = ?3
             WHERE id = ?4`
          )
            .bind(isOpen ? 1 : 0, safeNote, now, assignmentId)
            .run();
          await writeAudit(env, auth.user.sub, 'toggle_assignment', assignmentId, { isOpen });
          return jsonResponse(request, { ok: true, assignmentId, isOpen, updatedAt: now });
        }

        if (path === '/api/admin/submissions' && request.method === 'GET') {
          const assignmentId = url.searchParams.get('assignmentId')?.trim() || null;
          const stmt = assignmentId
            ? env.DB.prepare(
                `SELECT * FROM student_submissions WHERE assignment_id = ?1 ORDER BY submitted_at DESC LIMIT 1000`
              ).bind(assignmentId)
            : env.DB.prepare(
                `SELECT * FROM student_submissions ORDER BY submitted_at DESC LIMIT 1000`
              );
          const res = await stmt.all<Record<string, unknown>>();
          const submissions = (res.results ?? []).map((r) => ({
            ...r,
            answers: typeof r.answers_json === 'string' ? JSON.parse(r.answers_json) : {},
          }));
          return jsonResponse(request, { submissions });
        }

        const gradeMatch = path.match(/^\/api\/admin\/submissions\/([^/]+)\/grade$/);
        if (gradeMatch && request.method === 'PUT') {
          const submissionId = decodeURIComponent(gradeMatch[1]);
          const parsedBody = await safeReadJson<{
            teacherScore?: number;
            teacherFeedback?: string;
            studentName?: string;
          }>(request, 32 * 1024);
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const score = Number(body.teacherScore);
          if (!Number.isFinite(score) || score < 0 || score > 1000) {
            return jsonResponse(request, { error: 'Skor Guru tidak valid (0–1000).' }, 400);
          }
          const feedback = (body.teacherFeedback ?? '').trim().slice(0, 2000);
          await env.DB.prepare(
            `UPDATE student_submissions
             SET teacher_score = ?1, teacher_feedback = ?2, status = 'dinilai'
             WHERE id = ?3`
          )
            .bind(score, feedback, submissionId)
            .run();
          await writeAudit(env, auth.user.sub, 'grade_submission', submissionId, {
            studentName: (body.studentName ?? '').slice(0, 80),
            teacherScore: score,
          });
          return jsonResponse(request, { ok: true, submissionId });
        }

        // ── PROCTOR / REAL-TIME SUPERVISION ENDPOINTS ──────────────────────────
        if (path === '/api/admin/proctor/sessions' && request.method === 'GET') {
          const assignmentId = url.searchParams.get('assignmentId')?.trim() || null;
          const stmt = assignmentId
            ? env.DB.prepare(
                `SELECT * FROM exam_sessions WHERE assignment_id = ?1 ORDER BY started_at DESC LIMIT 300`
              ).bind(assignmentId)
            : env.DB.prepare(`SELECT * FROM exam_sessions ORDER BY started_at DESC LIMIT 300`);
          const res = await stmt.all<ExamSessionRow>();
          const rows = res.results ?? [];

          // Fetch latest security log per session in one lightweight query
          const logsStmt = assignmentId
            ? env.DB.prepare(
                `SELECT l.session_id, l.event_type, l.severity, l.duration_ms, l.created_at
                 FROM exam_security_logs l
                 INNER JOIN exam_sessions s ON s.id = l.session_id
                 WHERE s.assignment_id = ?1 AND l.severity IN ('MEDIUM','HIGH','CRITICAL')
                 ORDER BY l.created_at DESC LIMIT 500`
              ).bind(assignmentId)
            : env.DB.prepare(
                `SELECT session_id, event_type, severity, duration_ms, created_at
                 FROM exam_security_logs
                 WHERE severity IN ('MEDIUM','HIGH','CRITICAL')
                 ORDER BY created_at DESC LIMIT 500`
              );
          const logsRes = await logsStmt.all<{
            session_id: string;
            event_type: string;
            severity: string;
            duration_ms: number | null;
            created_at: string;
          }>();
          const lastLogBySession = new Map<
            string,
            { eventType: string; severity: string; durationMs: number | null; createdAt: string }
          >();
          for (const l of logsRes.results ?? []) {
            if (!lastLogBySession.has(l.session_id)) {
              lastLogBySession.set(l.session_id, {
                eventType: l.event_type,
                severity: l.severity,
                durationMs: l.duration_ms,
                createdAt: l.created_at,
              });
            }
          }

          const nowMs = Date.now();
          const kpi = { total: 0, online: 0, offline: 0, warning: 0, locked: 0, submitted: 0 };
          const sessions = rows.map((s) => {
            const isSubmitted = s.status === 'SUBMITTED' || s.status === 'FORCE_SUBMITTED';
            const isOnline = !isSubmitted && nowMs - Date.parse(s.last_heartbeat_at) <= 30000;
            kpi.total += 1;
            if (isSubmitted) kpi.submitted += 1;
            else if (s.status === 'LOCKED') kpi.locked += 1;
            else if (s.violation_count > 0) kpi.warning += 1;
            if (isOnline) kpi.online += 1;
            else if (!isSubmitted) kpi.offline += 1;

            return {
              id: s.id,
              assignmentId: s.assignment_id,
              studentName: s.student_name,
              studentClass: s.student_class,
              studentNisn: s.student_nisn,
              examDate: s.exam_date,
              status: s.status,
              isOnline,
              currentSection: s.current_section,
              currentQuestionNo: s.current_question_no,
              answeredCount: s.answered_count,
              totalQuestions: s.total_questions,
              violationCount: s.violation_count,
              lockedReason: s.locked_reason,
              allowRebind: s.allow_rebind === 1,
              startedAt: s.started_at,
              expiresAt: s.expires_at,
              lastHeartbeatAt: s.last_heartbeat_at,
              submissionId: s.submission_id,
              lastViolation: lastLogBySession.get(s.id) ?? null,
            };
          });

          return jsonResponse(request, { kpi, sessions, serverNow: new Date(nowMs).toISOString() });
        }

        const pLogsMatch = path.match(/^\/api\/admin\/proctor\/sessions\/([^/]+)\/logs$/);
        if (pLogsMatch && request.method === 'GET') {
          const sid = decodeURIComponent(pLogsMatch[1]);
          const [logsRes, notifsRes] = await Promise.all([
            env.DB.prepare(
              `SELECT id, event_type, severity, duration_ms, metadata_json, created_at
               FROM exam_security_logs WHERE session_id = ?1 ORDER BY created_at DESC LIMIT 150`
            )
              .bind(sid)
              .all<Record<string, unknown>>(),
            env.DB.prepare(
              `SELECT n.id, n.type, n.message, n.require_ack, n.created_at, r.read_at
               FROM exam_notifications n
               LEFT JOIN exam_notification_reads r ON r.notification_id = n.id AND r.session_id = ?1
               WHERE n.target_session_id = ?1
               ORDER BY n.created_at DESC LIMIT 50`
            )
              .bind(sid)
              .all<Record<string, unknown>>(),
          ]);

          return jsonResponse(request, {
            logs: (logsRes.results ?? []).map((l) => ({
              id: l.id,
              eventType: l.event_type,
              severity: l.severity,
              durationMs: l.duration_ms ?? null,
              metadata: typeof l.metadata_json === 'string' ? JSON.parse(l.metadata_json) : {},
              createdAt: l.created_at,
            })),
            notifications: (notifsRes.results ?? []).map((n) => ({
              id: n.id,
              type: n.type,
              message: n.message,
              requireAck: n.require_ack === 1,
              createdAt: n.created_at,
              readAt: n.read_at ?? null,
            })),
          });
        }

        const pLockMatch = path.match(/^\/api\/admin\/proctor\/sessions\/([^/]+)\/lock$/);
        if (pLockMatch && request.method === 'POST') {
          const sid = decodeURIComponent(pLockMatch[1]);
          const body = (await request.json().catch(() => ({}))) as { reason?: string };
          const reason =
            body.reason?.trim() ||
            'Sesi dikunci oleh Guru pengawas. Silakan menghadap Guru untuk klarifikasi.';
          await env.DB.prepare(
            `UPDATE exam_sessions SET status = 'LOCKED', locked_reason = ?1 WHERE id = ?2 AND status = 'IN_PROGRESS'`
          )
            .bind(reason, sid)
            .run();
          await logSecurityEvent(env, sid, 'LOCKED_BY_PROCTOR', 'CRITICAL', null, {
            reason,
            lockedBy: auth.user.email,
          });
          await writeAudit(env, auth.user.sub, 'proctor_lock_session', sid, { reason });
          return jsonResponse(request, { ok: true, sessionId: sid, status: 'LOCKED' });
        }

        const pUnlockMatch = path.match(/^\/api\/admin\/proctor\/sessions\/([^/]+)\/unlock$/);
        if (pUnlockMatch && request.method === 'POST') {
          const sid = decodeURIComponent(pUnlockMatch[1]);
          const body = (await request.json().catch(() => ({}))) as {
            resetStrikes?: boolean;
            allowRebind?: boolean;
          };
          const resetStrikes = Boolean(body.resetStrikes);
          const allowRebind = Boolean(body.allowRebind);

          await env.DB.prepare(
            `UPDATE exam_sessions
             SET status = CASE WHEN status = 'LOCKED' THEN 'IN_PROGRESS' ELSE status END,
                 locked_reason = NULL,
                 violation_count = CASE WHEN ?1 = 1 THEN 0 ELSE violation_count END,
                 allow_rebind = CASE WHEN ?2 = 1 THEN 1 ELSE allow_rebind END
             WHERE id = ?3 AND status IN ('IN_PROGRESS', 'LOCKED')`
          )
            .bind(resetStrikes ? 1 : 0, allowRebind ? 1 : 0, sid)
            .run();

          await logSecurityEvent(env, sid, 'UNLOCKED_BY_PROCTOR', 'LOW', null, {
            resetStrikes,
            allowRebind,
            unlockedBy: auth.user.email,
          });
          await writeAudit(env, auth.user.sub, 'proctor_unlock_session', sid, {
            resetStrikes,
            allowRebind,
          });
          return jsonResponse(request, { ok: true, sessionId: sid });
        }

        const pForceMatch = path.match(/^\/api\/admin\/proctor\/sessions\/([^/]+)\/force-submit$/);
        if (pForceMatch && request.method === 'POST') {
          const sid = decodeURIComponent(pForceMatch[1]);
          const body = (await request.json().catch(() => ({}))) as { reason?: string };
          const session = await env.DB.prepare('SELECT * FROM exam_sessions WHERE id = ?1')
            .bind(sid)
            .first<ExamSessionRow>();
          if (!session) {
            return jsonResponse(request, { error: 'Sesi tidak ditemukan.' }, 404);
          }
          await logSecurityEvent(env, sid, 'FORCE_SUBMITTED_BY_PROCTOR', 'CRITICAL', null, {
            reason: body.reason?.trim() || 'Diakhiri paksa oleh Guru pengawas',
            by: auth.user.email,
          });
          const receipt = await gradeAndFinalizeSession(env, session, 'FORCE_SUBMITTED');
          await writeAudit(env, auth.user.sub, 'proctor_force_submit', sid, {
            reason: body.reason?.trim() || '',
          });
          return jsonResponse(request, { ok: true, receipt });
        }

        if (path === '/api/admin/proctor/notifications' && request.method === 'POST') {
          const body = (await request.json().catch(() => ({}))) as {
            assignmentId?: string;
            targetSessionId?: string | null;
            type?: 'INFO' | 'WARNING' | 'URGENT';
            message?: string;
            requireAck?: boolean;
          };
          const assignmentId = (body.assignmentId ?? '').trim();
          const message = (body.message ?? '').trim().slice(0, 500);
          if (!assignmentId || !message) {
            return jsonResponse(request, { error: 'assignmentId dan pesan wajib diisi.' }, 400);
          }
          const type = ['INFO', 'WARNING', 'URGENT'].includes(String(body.type))
            ? String(body.type)
            : 'INFO';
          const requireAck = body.requireAck ? 1 : type === 'WARNING' || type === 'URGENT' ? 1 : 0;
          const targetSessionId = body.targetSessionId?.trim() || null;
          const nid = crypto.randomUUID();
          const createdAt = new Date().toISOString();

          await env.DB.prepare(
            `INSERT INTO exam_notifications (id, assignment_id, sender_id, target_session_id, type, message, require_ack, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
          )
            .bind(nid, assignmentId, auth.user.sub, targetSessionId, type, message, requireAck, createdAt)
            .run();
          await writeAudit(env, auth.user.sub, 'proctor_send_notification', targetSessionId ?? assignmentId, {
            type,
            broadcast: targetSessionId === null,
          });
          return jsonResponse(request, { ok: true, id: nid, createdAt }, 201);
        }

        if (path === '/api/admin/proctor/notifications' && request.method === 'GET') {
          const assignmentId = url.searchParams.get('assignmentId')?.trim() || null;
          const stmt = assignmentId
            ? env.DB.prepare(
                `SELECT n.*, s.student_name AS target_student_name,
                        (SELECT COUNT(*) FROM exam_notification_reads r WHERE r.notification_id = n.id) AS read_count
                 FROM exam_notifications n
                 LEFT JOIN exam_sessions s ON s.id = n.target_session_id
                 WHERE n.assignment_id = ?1
                 ORDER BY n.created_at DESC LIMIT 50`
              ).bind(assignmentId)
            : env.DB.prepare(
                `SELECT n.*, s.student_name AS target_student_name,
                        (SELECT COUNT(*) FROM exam_notification_reads r WHERE r.notification_id = n.id) AS read_count
                 FROM exam_notifications n
                 LEFT JOIN exam_sessions s ON s.id = n.target_session_id
                 ORDER BY n.created_at DESC LIMIT 50`
              );
          const res = await stmt.all<Record<string, unknown>>();
          return jsonResponse(request, {
            notifications: (res.results ?? []).map((n) => ({
              id: n.id,
              assignmentId: n.assignment_id,
              targetSessionId: n.target_session_id ?? null,
              targetStudentName: n.target_student_name ?? null,
              type: n.type,
              message: n.message,
              requireAck: n.require_ack === 1,
              readCount: Number(n.read_count ?? 0),
              createdAt: n.created_at,
            })),
          });
        }

        if (path === '/api/admin/audit-logs' && request.method === 'GET') {
          const res = await env.DB.prepare(
            `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100`
          ).all<Record<string, unknown>>();
          const logs = (res.results ?? []).map((r) => ({
            ...r,
            metadata: typeof r.metadata_json === 'string' ? JSON.parse(r.metadata_json) : {},
          }));
          return jsonResponse(request, { logs });
        }

        if (path === '/api/admin/attempts' && request.method === 'GET') {
          const gameId = url.searchParams.get('gameId')?.trim() || null;
          const sphere = url.searchParams.get('sphere')?.trim() || null;
          let query = `SELECT * FROM quiz_attempts`;
          const clauses: string[] = [];
          const params: string[] = [];
          if (gameId) {
            clauses.push(`game_id = ?${params.length + 1}`);
            params.push(gameId);
          }
          if (sphere && VALID_SPHERES_V6.has(sphere)) {
            clauses.push(`sphere = ?${params.length + 1}`);
            params.push(sphere);
          }
          if (clauses.length > 0) query += ` WHERE ${clauses.join(' AND ')}`;
          query += ` ORDER BY correct_count DESC, elapsed_ms ASC, created_at ASC LIMIT 2000`;
          const res = await env.DB.prepare(query).bind(...params).all();
          return jsonResponse(request, { attempts: res.results ?? [] });
        }

        const deleteMatch = path.match(/^\/api\/admin\/attempts\/([^/]+)$/);
        if (deleteMatch && request.method === 'DELETE') {
          const id = decodeURIComponent(deleteMatch[1]);
          await env.DB.prepare('DELETE FROM quiz_attempts WHERE id = ?1').bind(id).run();
          await writeAudit(env, auth.user.sub, 'delete_quiz_attempt', id, {});
          return jsonResponse(request, { ok: true, deletedId: id });
        }

        if (path === '/api/admin/locks' && request.method === 'PUT') {
          const parsedBody = await safeReadJson<{ locks?: Record<string, boolean> }>(
            request,
            64 * 1024
          );
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          if (!body.locks || typeof body.locks !== 'object' || Array.isArray(body.locks)) {
            return jsonResponse(request, { error: 'locks object diperlukan.' }, 400);
          }
          const now = new Date().toISOString();
          const stmts = Object.entries(body.locks).map(([gameId, locked]) =>
            env.DB.prepare(
              `INSERT INTO quiz_locks (game_id, locked, updated_at)
               VALUES (?1, ?2, ?3)
               ON CONFLICT(game_id) DO UPDATE SET locked = excluded.locked, updated_at = excluded.updated_at`
            ).bind(gameId.slice(0, 64), locked ? 1 : 0, now)
          );
          if (stmts.length > 0) await env.DB.batch(stmts);
          await writeAudit(env, auth.user.sub, 'update_quiz_locks', 'quiz_locks', {
            count: stmts.length,
          });
          return jsonResponse(request, { ok: true, updated: stmts.length });
        }

        const overrideMatch = path.match(/^\/api\/admin\/overrides\/([^/]+)$/);
        if (overrideMatch && request.method === 'PUT') {
          const gameId = decodeURIComponent(overrideMatch[1]).slice(0, 64);
          const parsedBody = await safeReadJson<{ override?: unknown }>(request, 512 * 1024);
          if (!parsedBody.ok) {
            return jsonResponse(request, { error: parsedBody.error }, parsedBody.status);
          }
          const body = parsedBody.data;
          const now = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO quiz_overrides (game_id, overrides_json, updated_at)
             VALUES (?1, ?2, ?3)
             ON CONFLICT(game_id) DO UPDATE SET overrides_json = excluded.overrides_json, updated_at = excluded.updated_at`
          )
            .bind(gameId, JSON.stringify(body.override ?? {}), now)
            .run();
          await writeAudit(env, auth.user.sub, 'update_quiz_override', gameId, {});
          return jsonResponse(request, { ok: true, gameId });
        }

        // ── ADMIN: LEARNING PROGRESS CONTROL ───────────────────────────────────
        if (path === '/api/admin/progress' && request.method === 'PUT') {
          const body = (await request.json().catch(() => ({}))) as {
            id?: string;
            status?: string;
            progressPct?: number;
            currentNote?: string;
          };
          const id = (body.id ?? '').trim();
          const status = body.status && VALID_PROGRESS_STATUS.has(body.status) ? body.status : null;
          const pct = Number(body.progressPct);
          if (!id || !status || !Number.isFinite(pct)) {
            return jsonResponse(request, { error: 'id, status, dan progressPct wajib diisi.' }, 400);
          }
          const safePct = Math.max(0, Math.min(100, Math.round(pct)));
          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE learning_progress SET status = ?1, progress_pct = ?2, current_note = ?3, updated_at = ?4 WHERE id = ?5`
          )
            .bind(status, safePct, (body.currentNote ?? '').trim().slice(0, 300), now, id)
            .run();
          await writeAudit(env, auth.user.sub, 'update_learning_progress', id, { status, progressPct: safePct });
          return jsonResponse(request, { ok: true, id, updatedAt: now });
        }

        // ── ADMIN: OFFICIAL CALENDAR EVENTS (ALL STUDENTS) ─────────────────────
        if (path === '/api/admin/calendar' && request.method === 'POST') {
          const body = (await request.json().catch(() => ({}))) as {
            subjectId?: string;
            title?: string;
            category?: string;
            eventDate?: string;
            eventTime?: string;
            description?: string;
          };
          const title = (body.title ?? '').trim().slice(0, 120);
          const eventDate = (body.eventDate ?? '').trim();
          const subjectId =
            body.subjectId && ['all', 'geografi', 'antropologi', 'pkn'].includes(body.subjectId)
              ? body.subjectId
              : 'all';
          const category =
            body.category && VALID_CAL_CATEGORIES.has(body.category) ? body.category : 'agenda';
          if (title.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
            return jsonResponse(request, { error: 'Judul dan tanggal (YYYY-MM-DD) wajib diisi.' }, 400);
          }
          const id = `cal-adm-${crypto.randomUUID()}`;
          const now = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO calendar_events (id, subject_id, title, category, event_date, event_time, description, owner_nisn, created_by, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, NULL, 'admin', ?8)`
          )
            .bind(
              id,
              subjectId,
              title,
              category,
              eventDate,
              (body.eventTime ?? '').trim().slice(0, 10),
              (body.description ?? '').trim().slice(0, 400),
              now
            )
            .run();
          await writeAudit(env, auth.user.sub, 'create_calendar_event', id, { subjectId, category, eventDate });
          return jsonResponse(request, { ok: true, id, createdAt: now }, 201);
        }

        const admCalDelMatch = path.match(/^\/api\/admin\/calendar\/([^/]+)$/);
        if (admCalDelMatch && request.method === 'DELETE') {
          const id = decodeURIComponent(admCalDelMatch[1]);
          await env.DB.prepare('DELETE FROM calendar_events WHERE id = ?1 AND owner_nisn IS NULL')
            .bind(id)
            .run();
          await writeAudit(env, auth.user.sub, 'delete_calendar_event', id, {});
          return jsonResponse(request, { ok: true, deletedId: id });
        }

        // ── ADMIN: STUDENT ACCOUNTS, BULK IMPORT, RESET PIN & DELETE ───────────
        if (path === '/api/admin/students' && request.method === 'GET') {
          const res = await env.DB.prepare(
            `SELECT nisn, full_name, class_name, avatar_id, created_at, updated_at
             FROM student_accounts ORDER BY class_name ASC, full_name ASC LIMIT 500`
          ).all<Record<string, unknown>>();
          return jsonResponse(request, { students: res.results ?? [] });
        }

        if (path === '/api/admin/students/bulk' && request.method === 'POST') {
          const body = (await request.json().catch(() => ({}))) as {
            students?: Array<{
              nisn?: string;
              fullName?: string;
              className?: string;
              pin?: string;
              avatarId?: string;
            }>;
            resetExistingPin?: boolean;
          };
          const rawList = Array.isArray(body.students) ? body.students : [];
          if (rawList.length === 0) {
            return jsonResponse(request, { error: 'Daftar siswa tidak boleh kosong.' }, 400);
          }
          if (rawList.length > 300) {
            return jsonResponse(request, { error: 'Maksimal 300 siswa per impor.' }, 400);
          }
          const resetExistingPin = Boolean(body.resetExistingPin);
          const now = new Date().toISOString();
          let createdCount = 0;
          let updatedCount = 0;
          let skippedCount = 0;
          const credentials: Array<{
            nisn: string;
            fullName: string;
            className: string;
            pin: string | null;
            status: 'created' | 'updated';
          }> = [];

          for (const item of rawList) {
            const nisn = (item.nisn ?? '').replace(/\D/g, '').trim();
            const fullName = (item.fullName ?? '').trim().slice(0, 80);
            const className = (item.className ?? '').trim().slice(0, 32);
            const avatarId = (item.avatarId ?? 'vulkan').trim().slice(0, 32) || 'vulkan';
            if (nisn.length < 4 || nisn.length > 12 || fullName.length < 2 || className.length < 1) {
              skippedCount += 1;
              continue;
            }
            const providedPin = (item.pin ?? '').replace(/\D/g, '').trim();
            const cleanPin =
              providedPin.length >= 4 && providedPin.length <= 10 ? providedPin : generateRandomPin();

            const existing = await env.DB.prepare('SELECT nisn FROM student_accounts WHERE nisn = ?1')
              .bind(nisn)
              .first<{ nisn: string }>();

            if (!existing) {
              const pinHash = await hashPassword(cleanPin);
              await env.DB.prepare(
                `INSERT INTO student_accounts (nisn, full_name, class_name, pin_hash, avatar_id, must_change_pin, created_at, updated_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7)`
              )
                .bind(nisn, fullName, className, pinHash, avatarId, now, now)
                .run();
              createdCount += 1;
              credentials.push({ nisn, fullName, className, pin: cleanPin, status: 'created' });
            } else if (resetExistingPin) {
              const pinHash = await hashPassword(cleanPin);
              await env.DB.prepare(
                `UPDATE student_accounts
                 SET full_name = ?1, class_name = ?2, pin_hash = ?3, must_change_pin = 1, updated_at = ?4
                 WHERE nisn = ?5`
              )
                .bind(fullName, className, pinHash, now, nisn)
                .run();
              updatedCount += 1;
              credentials.push({ nisn, fullName, className, pin: cleanPin, status: 'updated' });
            } else {
              await env.DB.prepare(
                `UPDATE student_accounts
                 SET full_name = ?1, class_name = ?2, updated_at = ?3
                 WHERE nisn = ?4`
              )
                .bind(fullName, className, now, nisn)
                .run();
              updatedCount += 1;
              credentials.push({ nisn, fullName, className, pin: null, status: 'updated' });
            }
          }

          await writeAudit(env, auth.user.sub, 'bulk_import_students', 'student_accounts', {
            createdCount,
            updatedCount,
            skippedCount,
            resetExistingPin,
          });
          return jsonResponse(request, {
            ok: true,
            createdCount,
            updatedCount,
            skippedCount,
            credentials,
          });
        }

        const resetPinMatch = path.match(/^\/api\/admin\/students\/([^/]+)\/reset-pin$/);
        if (resetPinMatch && request.method === 'POST') {
          const nisn = decodeURIComponent(resetPinMatch[1]).replace(/\D/g, '');
          const body = (await request.json().catch(() => ({}))) as {
            newPin?: string;
            random?: boolean;
          };
          const rawPin = (body.newPin ?? '').replace(/\D/g, '').trim();
          const useRandom = body.random === true || rawPin.length === 0;
          const finalPin = useRandom ? generateRandomPin() : rawPin;
          if (finalPin.length < 4 || finalPin.length > 10) {
            return jsonResponse(request, { error: 'PIN baru harus 4–10 digit angka.' }, 400);
          }
          const pinHash = await hashPassword(finalPin);
          const now = new Date().toISOString();
          await env.DB.prepare(
            'UPDATE student_accounts SET pin_hash = ?1, must_change_pin = 1, updated_at = ?2 WHERE nisn = ?3'
          )
            .bind(pinHash, now, nisn)
            .run();
          await writeAudit(env, auth.user.sub, 'reset_student_pin', nisn, { random: useRandom });
          return jsonResponse(request, { ok: true, nisn, generatedPin: finalPin });
        }

        const deleteStudentMatch = path.match(/^\/api\/admin\/students\/([^/]+)$/);
        if (deleteStudentMatch && request.method === 'DELETE') {
          const nisn = decodeURIComponent(deleteStudentMatch[1]).replace(/\D/g, '');
          if (!nisn) {
            return jsonResponse(request, { error: 'NISN tidak valid.' }, 400);
          }
          await env.DB.prepare('DELETE FROM student_accounts WHERE nisn = ?1').bind(nisn).run();
          await writeAudit(env, auth.user.sub, 'delete_student_account', nisn, {});
          return jsonResponse(request, { ok: true, deletedNisn: nisn });
        }

        // ── ADMIN: ROTATE ALL EXAM TOKENS ──────────────────────────────────────
        if (path === '/api/admin/assignments/rotate-all-tokens' && request.method === 'POST') {
          const asgRes = await env.DB.prepare('SELECT id FROM assignments').all<{ id: string }>();
          const ids = (asgRes.results ?? []).map((r) => r.id);
          const updatedTokens: Array<{ id: string; accessToken: string }> = [];
          const now = new Date().toISOString();
          const stmts = ids.map((id) => {
            const nextToken = generateExamCode();
            updatedTokens.push({ id, accessToken: nextToken });
            return env.DB.prepare(
              'UPDATE assignments SET access_token = ?1, requires_token = 1, updated_at = ?2 WHERE id = ?3'
            ).bind(nextToken, now, id);
          });
          if (stmts.length > 0) await env.DB.batch(stmts);
          await writeAudit(env, auth.user.sub, 'rotate_all_tokens', 'assignments', {
            count: updatedTokens.length,
          });
          return jsonResponse(request, { ok: true, count: updatedTokens.length, tokens: updatedTokens });
        }

        // ── ADMIN: STUDENT LEARNING ACTIVITY TRACKING ──────────────────────────
        if (path === '/api/admin/activity' && request.method === 'GET') {
          const [stuRes, actRes, quizAggRes, subAggRes] = await Promise.all([
            env.DB.prepare(
              `SELECT nisn, full_name, class_name, photo_data_url, must_change_pin, updated_at
               FROM student_accounts ORDER BY class_name ASC, full_name ASC LIMIT 500`
            ).all<Record<string, unknown>>(),
            env.DB.prepare(
              `SELECT id, student_nisn, subject_id, activity_type, item_id, item_title,
                      progress_pct, watched_seconds, duration_seconds, read_sections, total_sections, last_seen_at
               FROM student_activity_progress ORDER BY last_seen_at DESC LIMIT 2000`
            ).all<Record<string, unknown>>(),
            env.DB.prepare(
              `SELECT student_nisn, COUNT(*) AS quiz_count, ROUND(AVG(score_percent), 1) AS avg_quiz
               FROM quiz_attempts WHERE student_nisn IS NOT NULL GROUP BY student_nisn`
            ).all<{ student_nisn: string; quiz_count: number; avg_quiz: number }>(),
            env.DB.prepare(
              `SELECT student_nisn, COUNT(*) AS exam_count
               FROM student_submissions GROUP BY student_nisn`
            ).all<{ student_nisn: string; exam_count: number }>(),
          ]);

          return jsonResponse(request, {
            students: stuRes.results ?? [],
            activities: actRes.results ?? [],
            quizStats: quizAggRes.results ?? [],
            examStats: subAggRes.results ?? [],
          });
        }

        // ── ADMIN: MONITORING & SYSTEM ERROR LOGS ──────────────────────────────
        if (path === '/api/admin/monitoring' && request.method === 'GET') {
          const since24h = new Date(Date.now() - 86400 * 1000).toISOString();
          const [
            studentsCnt,
            activitiesCnt,
            quizCnt,
            subCnt,
            asgCnt,
            calCnt,
            auditCnt,
            err24Cnt,
            errLogs,
          ] = await Promise.all([
            env.DB.prepare('SELECT COUNT(*) AS c FROM student_accounts').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM student_activity_progress').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM quiz_attempts').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM student_submissions').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM assignments').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM calendar_events').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM audit_logs').first<{ c: number }>(),
            env.DB.prepare('SELECT COUNT(*) AS c FROM system_error_logs WHERE created_at >= ?1')
              .bind(since24h)
              .first<{ c: number }>(),
            env.DB.prepare(
              'SELECT id, source, path, status_code, message, created_at FROM system_error_logs ORDER BY created_at DESC LIMIT 30'
            ).all<Record<string, unknown>>(),
          ]);

          return jsonResponse(request, {
            checkedAt: new Date().toISOString(),
            features: {
              turnstileEnabled: Boolean(env.TURNSTILE_SECRET),
              r2Enabled: Boolean(env.MEDIA_BUCKET),
              maxLoginStrikes: MAX_STRIKES,
            },
            counts: {
              students: studentsCnt?.c ?? 0,
              activities: activitiesCnt?.c ?? 0,
              quizAttempts: quizCnt?.c ?? 0,
              submissions: subCnt?.c ?? 0,
              assignments: asgCnt?.c ?? 0,
              calendarEvents: calCnt?.c ?? 0,
              auditLogs: auditCnt?.c ?? 0,
              errorLogs24h: err24Cnt?.c ?? 0,
            },
            errorLogs: errLogs.results ?? [],
          });
        }

        // ── ADMIN: JSON SNAPSHOT BACKUP ────────────────────────────────────────
        if (path === '/api/admin/backup' && request.method === 'GET') {
          const [students, progress, calendar, assignments, questions, quizzes, submissions, activities] =
            await Promise.all([
              env.DB.prepare(
                'SELECT nisn, full_name, class_name, avatar_id, must_change_pin, created_at, updated_at FROM student_accounts'
              ).all(),
              env.DB.prepare('SELECT * FROM learning_progress').all(),
              env.DB.prepare('SELECT * FROM calendar_events').all(),
              env.DB.prepare(
                'SELECT id, slug, subject_id, sphere, title, subtitle, estimated_minutes, total_points, is_open, teacher_note, due_at, requires_token FROM assignments'
              ).all(),
              env.DB.prepare('SELECT * FROM assignment_questions').all(),
              env.DB.prepare('SELECT * FROM quiz_attempts').all(),
              env.DB.prepare('SELECT * FROM student_submissions').all(),
              env.DB.prepare('SELECT * FROM student_activity_progress').all(),
            ]);

          const snapshot = {
            exportedAt: new Date().toISOString(),
            app: 'AntroGeoPKN10',
            tables: {
              student_accounts: students.results ?? [],
              learning_progress: progress.results ?? [],
              calendar_events: calendar.results ?? [],
              assignments: assignments.results ?? [],
              assignment_questions: questions.results ?? [],
              quiz_attempts: quizzes.results ?? [],
              student_submissions: submissions.results ?? [],
              student_activity_progress: activities.results ?? [],
            },
          };
          await writeAudit(env, auth.user.sub, 'export_backup_json', 'database', {});
          const day = new Date().toISOString().slice(0, 10);
          return new Response(JSON.stringify(snapshot, null, 2), {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Content-Disposition': `attachment; filename="antrogeopkn10-backup-${day}.json"`,
              'X-Content-Type-Options': 'nosniff',
              'Cache-Control': 'no-store',
              'Referrer-Policy': 'no-referrer',
              ...corsHeaders(request),
            },
          });
        }
      }

      return jsonResponse(request, { error: 'Not Found' }, 404);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(JSON.stringify({ level: 'error', path, message: msg }));
      await logSystemError(env, 'worker', path, 500, msg);
      return jsonResponse(request, { error: 'Terjadi gangguan pada server.' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

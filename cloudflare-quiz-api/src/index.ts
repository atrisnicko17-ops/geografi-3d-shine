export interface Env {
  DB: D1Database;
  ADMIN_EMAIL: string;
  JWT_SECRET: string;
}

const ALLOWED_ORIGINS = new Set([
  'https://geografi-3d-shine.vercel.app',
  'https://mrant.vercel.app',
  'https://mr-ant.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const TOKEN_TTL_SECONDS = 60 * 60 * 24; // 24h
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://geografi-3d-shine.vercel.app';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(request: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request),
    },
  });
}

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
  const auth = request.headers.get('Authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return { ok: false };
  const verified = await verifyJwt(auth.slice(7).trim(), env.JWT_SECRET);
  if (!verified) return { ok: false };
  return { ok: true, user: { sub: verified.sub, email: verified.email } };
}

const MAX_STRIKES = 2;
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // ── HEALTH ───────────────────────────────────────────────────────────────
      if (path === '/health' && request.method === 'GET') {
        return jsonResponse(request, {
          ok: true,
          service: 'geosfer-api',
          db: 'cloudflare-d1',
          supabase: false,
        });
      }

      // ── AUTH (100% Cloudflare D1 + PBKDF2 + HMAC-SHA256 JWT) ─────────────────
      if (path === '/api/auth/login' && request.method === 'POST') {
        if (!env.JWT_SECRET) {
          return jsonResponse(request, { error: 'Server belum dikonfigurasi JWT_SECRET.' }, 500);
        }
        const ip = getClientIp(request);
        const rateKey = `login:${ip}`;
        const rl = await checkRateLimit(env, rateKey);
        if (rl.blocked) {
          const mins = Math.max(1, Math.ceil(rl.retryAfterSec / 60));
          return jsonResponse(
            request,
            {
              error: `Terlalu banyak percobaan salah (anti-spam aktif). Akses login diblokir sementara selama ${mins} menit.`,
            },
            429
          );
        }

        const body = (await request.json()) as { email?: string; password?: string };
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
                error:
                  '2 kali salah! Akses dianggap spam dan dikunci selama 15 menit demi keamanan.',
              },
              429
            );
          }
          return jsonResponse(
            request,
            {
              error:
                'Email atau kata sandi Guru tidak sesuai. Sisa 1 percobaan sebelum terkunci 15 menit.',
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
        return jsonResponse(request, {
          ok: true,
          token,
          user: { id: admin.id, email: admin.email, fullName: admin.full_name },
        });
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
        const body = (await request.json()) as {
          currentPassword?: string;
          newPassword?: string;
        };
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
            `SELECT id, slug, sphere, title, subtitle, estimated_minutes, total_points,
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
                  error:
                    'Token salah 2 kali! Akses dianggap spam dan diblokir sementara 15 menit.',
                },
                429
              );
            }
            return jsonResponse(
              request,
              {
                error:
                  'Token Blok Tes tidak sesuai. Sisa 1 percobaan sebelum diblokir 15 menit.',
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

        const questions = (qs.results ?? []).map((row) => ({
          id: row.id,
          assignment_id: row.assignment_id,
          order_num: row.order_num,
          question_type: row.question_type,
          prompt: row.prompt,
          context_data: row.context_data,
          options:
            typeof row.options_json === 'string' && row.options_json
              ? JSON.parse(row.options_json)
              : undefined,
          points: row.points,
        }));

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

        const questions = (qs.results ?? []).map((row) => ({
          id: row.id,
          assignment_id: row.assignment_id,
          order_num: row.order_num,
          question_type: row.question_type,
          prompt: row.prompt,
          context_data: row.context_data,
          options:
            typeof row.options_json === 'string' && row.options_json
              ? JSON.parse(row.options_json)
              : undefined,
          points: row.points,
        }));
        return jsonResponse(request, { questions });
      }

      if (path === '/api/portal/submit' && request.method === 'POST') {
        const body = (await request.json()) as {
          assignmentId?: string;
          studentName?: string;
          studentClass?: string;
          studentNisn?: string;
          examDate?: string;
          cheatViolations?: number;
          violationLog?: string[];
          examToken?: string;
          answers?: Record<string, number | string>;
        };
        const assignmentId = (body.assignmentId ?? '').trim();
        const studentName = (body.studentName ?? '').trim();
        const studentClass = (body.studentClass ?? '').trim();
        const studentNisn = (body.studentNisn ?? '').trim();
        const examDate = (body.examDate ?? '').trim().slice(0, 20) || new Date().toISOString().slice(0, 10);
        const cheatViolations = Math.min(Math.max(Math.round(Number(body.cheatViolations ?? 0)), 0), 50);
        const violationLogJson = JSON.stringify(
          Array.isArray(body.violationLog) ? body.violationLog.slice(0, 20).map(String) : []
        );
        const examToken = (body.examToken ?? '').trim();
        const answers = body.answers && typeof body.answers === 'object' ? body.answers : {};

        if (studentName.length < 2 || studentClass.length < 2 || !/^\d{4,15}$/.test(studentNisn)) {
          return jsonResponse(request, { error: 'Data identitas siswa tidak valid.' }, 400);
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
        const body = (await request.json()) as {
          id?: string;
          gameId?: string;
          gameTitle?: string;
          sphere?: string;
          studentName?: string;
          studentClass?: string | null;
          avatarId?: string;
          correctCount?: number;
          wrongCount?: number;
          totalQuestions?: number;
          scorePercent?: number;
          elapsedMs?: number;
          answersReview?: unknown[];
        };
        const studentName = (body.studentName ?? '').trim();
        const sphere = body.sphere ?? '';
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
          !['litosfer', 'atmosfer', 'hidrosfer'].includes(sphere) ||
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
            id, game_id, game_title, sphere, student_name, student_class, avatar_id,
            correct_count, wrong_count, total_questions, score_percent, elapsed_ms,
            answers_review_json, created_at
          ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)`
        )
          .bind(
            id,
            gameId,
            gameTitle,
            sphere,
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

      // ── ADMIN-ONLY ROUTES (Cloudflare HMAC JWT) ──────────────────────────────
      if (path.startsWith('/api/admin/')) {
        const auth = await requireAdmin(request, env);
        if (!auth.ok) {
          return jsonResponse(request, { error: 'Akses ditolak. Silakan login sebagai Guru.' }, 401);
        }

        if (path === '/api/admin/portal/global' && request.method === 'POST') {
          const body = (await request.json()) as { isOpen?: boolean; note?: string | null };
          const isOpen = Boolean(body.isOpen);
          const now = new Date().toISOString();
          await env.DB.prepare(
            `INSERT INTO portal_settings (key, bool_value, note, updated_at)
             VALUES ('global_portal_open', ?1, ?2, ?3)
             ON CONFLICT(key) DO UPDATE SET bool_value = excluded.bool_value, note = excluded.note, updated_at = excluded.updated_at`
          )
            .bind(isOpen ? 1 : 0, body.note ?? null, now)
            .run();
          await writeAudit(env, auth.user.sub, 'toggle_global_portal', 'global_portal_open', {
            isOpen,
            note: body.note ?? null,
          });
          return jsonResponse(request, { ok: true, globalPortalOpen: isOpen, updatedAt: now });
        }

        if (path === '/api/admin/assignments' && request.method === 'GET') {
          const res = await env.DB.prepare(
            `SELECT id, slug, sphere, title, subtitle, estimated_minutes, total_points,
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
          const body = (await request.json()) as {
            estimatedMinutes?: number;
            teacherNote?: string | null;
          };
          const mins = Math.min(Math.max(Math.round(Number(body.estimatedMinutes ?? 35)), 5), 180);
          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE assignments SET estimated_minutes = ?1, teacher_note = ?2, updated_at = ?3 WHERE id = ?4`
          )
            .bind(mins, body.teacherNote ?? null, now, assignmentId)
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
          const body = (await request.json()) as {
            questionType?: 'multiple_choice' | 'true_false' | 'matching' | 'short_analysis' | 'essay';
            prompt?: string;
            contextData?: string;
            options?: string[];
            points?: number;
            correctIndex?: number;
            modelAnswer?: string;
          };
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
          const body = (await request.json()) as {
            questionType?: 'multiple_choice' | 'true_false' | 'matching' | 'short_analysis' | 'essay';
            prompt?: string;
            contextData?: string;
            options?: string[];
            points?: number;
            correctIndex?: number;
            modelAnswer?: string;
          };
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
          const body = (await request.json()) as { isOpen?: boolean; note?: string | null };
          const isOpen = Boolean(body.isOpen);
          const now = new Date().toISOString();
          await env.DB.prepare(
            `UPDATE assignments
             SET is_open = ?1,
                 teacher_note = ?2,
                 opened_at = CASE WHEN ?1 = 1 THEN COALESCE(opened_at, ?3) ELSE opened_at END,
                 updated_at = ?3
             WHERE id = ?4`
          )
            .bind(isOpen ? 1 : 0, body.note ?? null, now, assignmentId)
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
          const body = (await request.json()) as {
            teacherScore?: number;
            teacherFeedback?: string;
            studentName?: string;
          };
          const score = Number(body.teacherScore);
          if (!Number.isFinite(score) || score < 0) {
            return jsonResponse(request, { error: 'Skor Guru tidak valid.' }, 400);
          }
          await env.DB.prepare(
            `UPDATE student_submissions
             SET teacher_score = ?1, teacher_feedback = ?2, status = 'dinilai'
             WHERE id = ?3`
          )
            .bind(score, (body.teacherFeedback ?? '').trim(), submissionId)
            .run();
          await writeAudit(env, auth.user.sub, 'grade_submission', submissionId, {
            studentName: body.studentName ?? '',
            teacherScore: score,
          });
          return jsonResponse(request, { ok: true, submissionId });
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
          if (sphere && ['litosfer', 'atmosfer', 'hidrosfer'].includes(sphere)) {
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
          return jsonResponse(request, { ok: true, deletedId: id });
        }

        if (path === '/api/admin/locks' && request.method === 'PUT') {
          const body = (await request.json()) as { locks?: Record<string, boolean> };
          if (!body.locks || typeof body.locks !== 'object') {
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
          const body = (await request.json()) as { override?: unknown };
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
      }

      return jsonResponse(request, { error: 'Not Found' }, 404);
    } catch (err) {
      console.error(
        JSON.stringify({
          level: 'error',
          path,
          message: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse(request, { error: 'Internal Server Error' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

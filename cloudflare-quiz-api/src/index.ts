export interface Env {
  DB: D1Database;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  ADMIN_EMAIL: string;
}

const ALLOWED_ORIGINS = new Set([
  'https://geografi-3d-shine.vercel.app',
  'https://mrant.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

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

async function verifyAdmin(request: Request, env: Env): Promise<{ ok: boolean; email?: string }> {
  const authHeader = request.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return { ok: false };
  const token = authHeader.slice(7).trim();
  if (!token) return { ok: false };

  try {
    const res = await fetch(`${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });
    if (!res.ok) return { ok: false };
    const user = (await res.json()) as { email?: string };
    const userEmail = (user.email ?? '').toLowerCase();
    const expected = (env.ADMIN_EMAIL ?? '').toLowerCase();
    if (!expected || userEmail !== expected) return { ok: false };
    return { ok: true, email: userEmail };
  } catch {
    return { ok: false };
  }
}

interface AttemptPayload {
  id?: string;
  gameId: string;
  gameTitle: string;
  sphere: 'litosfer' | 'atmosfer' | 'hidrosfer';
  studentName: string;
  studentClass?: string | null;
  avatarId: string;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  scorePercent: number;
  elapsedMs: number;
  answersReview?: unknown[];
  createdAt?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // Health check
      if (path === '/health' && request.method === 'GET') {
        return jsonResponse(request, { ok: true, service: 'geosfer-quiz-api', db: 'd1' });
      }

      // Public config: quiz locks + Bank Soal overrides synced across all student phones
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
        for (const row of locksRes.results ?? []) {
          locks[row.game_id] = row.locked === 1;
        }

        const overrides: Record<string, unknown> = {};
        for (const row of overridesRes.results ?? []) {
          try {
            overrides[row.game_id] = JSON.parse(row.overrides_json);
          } catch {
            // Skip malformed JSON rows safely
          }
        }

        return jsonResponse(request, { locks, overrides });
      }

      // Public leaderboard (no answers_review leaked)
      if (path === '/api/leaderboard' && request.method === 'GET') {
        const gameId = url.searchParams.get('gameId')?.trim() || null;
        const limitParam = Number(url.searchParams.get('limit') ?? '20');
        const limit = Number.isFinite(limitParam) ? Math.min(Math.max(Math.round(limitParam), 1), 100) : 20;

        const stmt = gameId
          ? env.DB.prepare(
              `SELECT id, game_id, game_title, sphere, student_name, student_class, avatar_id,
                      correct_count, wrong_count, total_questions, score_percent, elapsed_ms, created_at
               FROM quiz_attempts
               WHERE game_id = ?1
               ORDER BY correct_count DESC, elapsed_ms ASC, created_at ASC
               LIMIT ?2`
            ).bind(gameId, limit)
          : env.DB.prepare(
              `SELECT id, game_id, game_title, sphere, student_name, student_class, avatar_id,
                      correct_count, wrong_count, total_questions, score_percent, elapsed_ms, created_at
               FROM quiz_attempts
               ORDER BY correct_count DESC, elapsed_ms ASC, created_at ASC
               LIMIT ?1`
            ).bind(limit);

        const res = await stmt.all();
        return jsonResponse(request, { attempts: res.results ?? [] });
      }

      // Public student attempt submission (strict validation)
      if (path === '/api/attempts' && request.method === 'POST') {
        const body = (await request.json()) as Partial<AttemptPayload>;
        const studentName = (body.studentName ?? '').trim();
        const sphere = body.sphere;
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
          !['litosfer', 'atmosfer', 'hidrosfer'].includes(String(sphere)) ||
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
        const reviewJson = JSON.stringify(Array.isArray(body.answersReview) ? body.answersReview.slice(0, 50) : []);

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

      // Admin-only routes
      if (path.startsWith('/api/admin/')) {
        const auth = await verifyAdmin(request, env);
        if (!auth.ok) {
          return jsonResponse(request, { error: 'Akses ditolak. Login Guru diperlukan.' }, 401);
        }

        // Full attempts list for Teacher CSV export
        if (path === '/api/admin/attempts' && request.method === 'GET') {
          const gameId = url.searchParams.get('gameId')?.trim() || null;
          const sphere = url.searchParams.get('sphere')?.trim() || null;

          let query = `SELECT id, game_id, game_title, sphere, student_name, student_class, avatar_id,
                              correct_count, wrong_count, total_questions, score_percent, elapsed_ms,
                              answers_review_json, created_at
                       FROM quiz_attempts`;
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
          if (clauses.length > 0) {
            query += ` WHERE ${clauses.join(' AND ')}`;
          }
          query += ` ORDER BY correct_count DESC, elapsed_ms ASC, created_at ASC LIMIT 2000`;

          const res = await env.DB.prepare(query).bind(...params).all();
          return jsonResponse(request, { attempts: res.results ?? [] });
        }

        // Delete one attempt
        const deleteMatch = path.match(/^\/api\/admin\/attempts\/([^/]+)$/);
        if (deleteMatch && request.method === 'DELETE') {
          const id = decodeURIComponent(deleteMatch[1]);
          await env.DB.prepare('DELETE FROM quiz_attempts WHERE id = ?1').bind(id).run();
          return jsonResponse(request, { ok: true, deletedId: id });
        }

        // Update quiz locks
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
          if (stmts.length > 0) {
            await env.DB.batch(stmts);
          }
          return jsonResponse(request, { ok: true, updated: stmts.length });
        }

        // Update Bank Soal overrides for one game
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
          return jsonResponse(request, { ok: true, gameId });
        }
      }

      return jsonResponse(request, { error: 'Not Found' }, 404);
    } catch (err) {
      console.error(JSON.stringify({ level: 'error', path, message: err instanceof Error ? err.message : String(err) }));
      return jsonResponse(request, { error: 'Internal Server Error' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

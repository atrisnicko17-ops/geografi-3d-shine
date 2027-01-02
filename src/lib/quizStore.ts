import {
  getQuizGamesBySphere,
  type AnswerReviewItem,
  type BalloonStage,
  type ChoiceQuestion,
  type QuizGameItem,
  type RescueScenario,
  type SphereQuizCategory,
  type VisualQuizQuestion,
} from '../data/quizGamesData';

export const QUIZ_ATTEMPTS_STORAGE_KEY = 'atlas_geosfer_quiz_attempts_v1';
export const QUIZ_PROFILE_STORAGE_KEY = 'atlas_geosfer_quiz_profile_v1';
export const QUIZ_LOCKS_STORAGE_KEY = 'atlas_geosfer_quiz_locks_v1';
export const QUIZ_OVERRIDES_STORAGE_KEY = 'atlas_geosfer_quiz_overrides_v1';

const CSV_FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]|^\s+[=+\-@\t\r]/;
const VALID_SPHERES: ReadonlySet<string> = new Set([
  'litosfer',
  'atmosfer',
  'hidrosfer',
  'ant-bab2',
  'ant-bab3',
  'pkn-bab3',
  'pkn-bab4',
]);

export interface StudentQuizProfile {
  studentName: string;
  studentClass: string;
  avatarId: string;
}

export interface QuizAttemptRecord {
  id: string;
  gameId: string;
  gameTitle: string;
  sphere: SphereQuizCategory;
  studentName: string;
  studentClass: string;
  avatarId: string;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  scorePercent: number;
  elapsedMs: number;
  createdAt: string;
  answersReview: AnswerReviewItem[];
}

export interface SaveQuizAttemptInput {
  gameId: string;
  gameTitle: string;
  sphere: SphereQuizCategory;
  studentName: string;
  studentClass?: string;
  avatarId: string;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  elapsedMs: number;
  answersReview: AnswerReviewItem[];
}

export interface SubmitQuizAttemptResult {
  record: QuizAttemptRecord;
  syncedRemote: boolean;
}

function canUseStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function generateAttemptId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function isValidAttemptRecord(raw: unknown): raw is QuizAttemptRecord {
  if (typeof raw !== 'object' || raw === null) {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.gameId === 'string' &&
    typeof obj.gameTitle === 'string' &&
    typeof obj.sphere === 'string' &&
    VALID_SPHERES.has(obj.sphere) &&
    typeof obj.studentName === 'string' &&
    typeof obj.correctCount === 'number' &&
    typeof obj.wrongCount === 'number' &&
    typeof obj.totalQuestions === 'number' &&
    typeof obj.elapsedMs === 'number' &&
    typeof obj.createdAt === 'string' &&
    Array.isArray(obj.answersReview)
  );
}

/**
 * Comparator peringkat kuis:
 * 1. Jumlah jawaban benar terbanyak (DESC)
 * 2. Tie-breaker: waktu penyelesaian tercepat (ASC)
 * 3. Tie-breaker akhir: percobaan lebih awal (ASC)
 */
export function compareQuizAttempts(a: QuizAttemptRecord, b: QuizAttemptRecord): number {
  if (b.correctCount !== a.correctCount) {
    return b.correctCount - a.correctCount;
  }
  if (a.elapsedMs !== b.elapsedMs) {
    return a.elapsedMs - b.elapsedMs;
  }
  return a.createdAt.localeCompare(b.createdAt);
}

/**
 * Format durasi milidetik menjadi `MM:SS.d` (contoh: `01:24.6`).
 */
export function formatElapsedMs(elapsedMs: number): string {
  const safeMs = Math.max(0, Math.round(elapsedMs));
  const totalTenths = Math.floor(safeMs / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

export function loadQuizAttempts(): QuizAttemptRecord[] {
  if (!canUseStorage()) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(QUIZ_ATTEMPTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidAttemptRecord);
  } catch {
    return [];
  }
}

function persistQuizAttempts(attempts: QuizAttemptRecord[]): void {
  if (!canUseStorage()) {
    return;
  }
  try {
    // Batasi maksimal 500 percobaan lokal agar tidak membebani kuota localStorage.
    const trimmed = attempts.slice(0, 500);
    window.localStorage.setItem(QUIZ_ATTEMPTS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Abaikan jika penyimpanan browser penuh atau dibatasi mode privat.
  }
}

/**
 * Mengambil papan peringkat yang sudah diurutkan (Benar Terbanyak → Waktu Tercepat).
 */
export function getLeaderboard(gameId?: string, sphere?: SphereQuizCategory): QuizAttemptRecord[] {
  const all = loadQuizAttempts();
  const filtered = all.filter((item) => {
    if (gameId && item.gameId !== gameId) {
      return false;
    }
    if (sphere && item.sphere !== sphere) {
      return false;
    }
    return true;
  });
  return [...filtered].sort(compareQuizAttempts);
}

export function getBestAttemptForGame(gameId: string): QuizAttemptRecord | null {
  const board = getLeaderboard(gameId);
  return board.length > 0 ? board[0] : null;
}

export function getAttemptsBySphere(sphere: SphereQuizCategory): QuizAttemptRecord[] {
  return getLeaderboard(undefined, sphere);
}

export function getAttemptRank(attemptId: string, gameId: string): {
  rank: number;
  total: number;
} {
  const board = getLeaderboard(gameId);
  const idx = board.findIndex((item) => item.id === attemptId);
  return {
    rank: idx >= 0 ? idx + 1 : board.length + 1,
    total: Math.max(board.length, 1),
  };
}

export function saveQuizAttemptLocal(input: SaveQuizAttemptInput): QuizAttemptRecord {
  const cleanName = input.studentName.trim().replace(/\s+/g, ' ').slice(0, 80) || 'Siswa';
  const cleanClass = (input.studentClass ?? '').trim().replace(/\s+/g, ' ').slice(0, 32);
  const safeTotal = Math.max(1, Math.round(input.totalQuestions));
  const safeCorrect = Math.min(safeTotal, Math.max(0, Math.round(input.correctCount)));
  const safeWrong = Math.max(0, Math.round(input.wrongCount));
  const safeElapsed = Math.max(0, Math.round(input.elapsedMs));
  const scorePercent = Math.round((safeCorrect / safeTotal) * 100);

  const record: QuizAttemptRecord = {
    id: generateAttemptId(),
    gameId: input.gameId,
    gameTitle: input.gameTitle,
    sphere: input.sphere,
    studentName: cleanName,
    studentClass: cleanClass,
    avatarId: input.avatarId || 'vulkan',
    correctCount: safeCorrect,
    wrongCount: safeWrong,
    totalQuestions: safeTotal,
    scorePercent,
    elapsedMs: safeElapsed,
    createdAt: new Date().toISOString(),
    answersReview: Array.isArray(input.answersReview) ? input.answersReview : [],
  };

  const existing = loadQuizAttempts();
  persistQuizAttempts([record, ...existing]);
  return record;
}

export const CLOUDFLARE_QUIZ_API_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_CLOUDFLARE_QUIZ_API_URL as string | undefined)?.replace(/\/$/, '') ||
    'https://geosfer-quiz-api.shinehighschool.workers.dev'
  : '';

const QUIZ_REQUEST_TIMEOUT_MS = 15000;
const ADMIN_SESSION_EXPIRED_EVENT = 'agp:admin-session-expired';

async function fetchQuizWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = QUIZ_REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer =
    typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}

function notifyAdminSessionExpired(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('atlas_geosfer_cf_admin_token_v1');
      window.localStorage.removeItem('atlas_geosfer_cf_admin_user_v1');
      window.dispatchEvent(new CustomEvent(ADMIN_SESSION_EXPIRED_EVENT));
    }
  } catch {
    // ignore
  }
}

/**
 * Menyimpan hasil kuis secara lokal terlebih dahulu (instan & offline-safe),
 * lalu mengirim ke Cloudflare D1 (`geosfer-quiz-api`) agar terekap lintas-HP siswa.
 * Tidak pernah melempar error ke UI jika jaringan offline.
 */
export async function submitQuizAttempt(
  input: SaveQuizAttemptInput
): Promise<SubmitQuizAttemptResult> {
  const record = saveQuizAttemptLocal(input);

  // Utama: kirim ke Cloudflare D1 Worker API (Free-Tier, tanpa batas proyek Supabase)
  try {
    const stuToken =
      import.meta.env.DEV && typeof window !== 'undefined'
        ? window.localStorage.getItem('antrogeopkn10_student_token') || ''
        : '';
    let stuNisn: string | null = null;
    if (typeof window !== 'undefined') {
      try {
        const rawProf = window.localStorage.getItem('antrogeopkn10_student_profile');
        if (rawProf) stuNisn = (JSON.parse(rawProf) as { nisn?: string }).nisn ?? null;
      } catch {
        stuNisn = null;
      }
    }
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (stuToken) headers['X-Student-Token'] = stuToken;
    const subjectId = record.sphere.startsWith('ant-')
      ? 'antropologi'
      : record.sphere.startsWith('pkn-')
      ? 'pkn'
      : 'geografi';

    const res = await fetchQuizWithTimeout(`${CLOUDFLARE_QUIZ_API_URL}/api/attempts`, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: JSON.stringify({
        id: record.id,
        gameId: record.gameId,
        gameTitle: record.gameTitle,
        subjectId,
        sphere: record.sphere,
        studentNisn: stuNisn,
        studentName: record.studentName,
        studentClass: record.studentClass || null,
        avatarId: record.avatarId,
        correctCount: record.correctCount,
        wrongCount: record.wrongCount,
        totalQuestions: record.totalQuestions,
        scorePercent: record.scorePercent,
        elapsedMs: record.elapsedMs,
        answersReview: record.answersReview,
      }),
    });
    if (res.ok) {
      return { record, syncedRemote: true };
    }
  } catch {
    // Tetap aman secara offline — data sudah tersimpan di localStorage
  }

  return { record, syncedRemote: false };
}

/**
 * Mengambil papan peringkat publik lintas-HP dari Cloudflare D1.
 */
export async function fetchCloudLeaderboard(
  gameId?: string,
  limit = 20
): Promise<QuizAttemptRecord[] | null> {
  try {
    const params = new URLSearchParams({ limit: String(limit) });
    if (gameId) params.set('gameId', gameId);
    const res = await fetchQuizWithTimeout(
      `${CLOUDFLARE_QUIZ_API_URL}/api/leaderboard?${params.toString()}`
    );
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      attempts?: Array<{
        id: string;
        game_id: string;
        game_title: string;
        sphere: SphereQuizCategory;
        student_name: string;
        student_class: string | null;
        avatar_id: string;
        correct_count: number;
        wrong_count: number;
        total_questions: number;
        score_percent: number;
        elapsed_ms: number;
        created_at: string;
      }>;
    };
    if (!Array.isArray(data.attempts)) return null;
    return data.attempts.map((row) => ({
      id: row.id,
      gameId: row.game_id,
      gameTitle: row.game_title,
      sphere: row.sphere,
      studentName: row.student_name,
      studentClass: row.student_class ?? '',
      avatarId: row.avatar_id,
      correctCount: row.correct_count,
      wrongCount: row.wrong_count,
      totalQuestions: row.total_questions,
      scorePercent: row.score_percent,
      elapsedMs: row.elapsed_ms,
      createdAt: row.created_at,
      answersReview: [],
    }));
  } catch {
    return null;
  }
}

/**
 * Sinkronisasi konfigurasi kunci kuis & Bank Soal dari Cloudflare D1 ke localStorage.
 */
export async function syncQuizConfigFromCloud(): Promise<boolean> {
  if (!canUseStorage()) return false;
  try {
    const res = await fetchQuizWithTimeout(`${CLOUDFLARE_QUIZ_API_URL}/api/config`);
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as {
      locks?: Record<string, boolean>;
      overrides?: Record<string, unknown>;
    };
    if (data.locks && typeof data.locks === 'object' && Object.keys(data.locks).length > 0) {
      window.localStorage.setItem(QUIZ_LOCKS_STORAGE_KEY, JSON.stringify(data.locks));
    }
    if (
      data.overrides &&
      typeof data.overrides === 'object' &&
      Object.keys(data.overrides).length > 0
    ) {
      window.localStorage.setItem(QUIZ_OVERRIDES_STORAGE_KEY, JSON.stringify(data.overrides));
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Mengambil seluruh rekap nilai siswa (khusus Guru terverifikasi via HttpOnly cookie / token dev).
 */
export async function fetchAdminAttemptsFromCloud(
  accessToken: string | null,
  gameId?: string,
  sphere?: SphereQuizCategory
): Promise<QuizAttemptRecord[] | null> {
  try {
    const params = new URLSearchParams();
    if (gameId) params.set('gameId', gameId);
    if (sphere) params.set('sphere', sphere);
    const headers: Record<string, string> = {};
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const res = await fetchQuizWithTimeout(
      `${CLOUDFLARE_QUIZ_API_URL}/api/admin/attempts?${params.toString()}`,
      {
        credentials: 'include',
        headers,
      }
    );
    if (res.status === 401) {
      notifyAdminSessionExpired();
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      attempts?: Array<{
        id: string;
        game_id: string;
        game_title: string;
        sphere: SphereQuizCategory;
        student_name: string;
        student_class: string | null;
        avatar_id: string;
        correct_count: number;
        wrong_count: number;
        total_questions: number;
        score_percent: number;
        elapsed_ms: number;
        answers_review_json?: string;
        created_at: string;
      }>;
    };
    if (!Array.isArray(data.attempts)) return null;
    return data.attempts.map((row) => {
      let review: AnswerReviewItem[] = [];
      if (row.answers_review_json) {
        try {
          const parsed = JSON.parse(row.answers_review_json);
          if (Array.isArray(parsed)) review = parsed as AnswerReviewItem[];
        } catch {
          review = [];
        }
      }
      return {
        id: row.id,
        gameId: row.game_id,
        gameTitle: row.game_title,
        sphere: row.sphere,
        studentName: row.student_name,
        studentClass: row.student_class ?? '',
        avatarId: row.avatar_id,
        correctCount: row.correct_count,
        wrongCount: row.wrong_count,
        totalQuestions: row.total_questions,
        scorePercent: row.score_percent,
        elapsedMs: row.elapsed_ms,
        createdAt: row.created_at,
        answersReview: review,
      };
    });
  } catch {
    return null;
  }
}

export function clearLocalQuizAttempts(): void {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.removeItem(QUIZ_ATTEMPTS_STORAGE_KEY);
  } catch {
    // Abaikan kegagalan storage.
  }
}

export function loadLastStudentProfile(): StudentQuizProfile | null {
  if (!canUseStorage()) {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(QUIZ_PROFILE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StudentQuizProfile>;
    if (typeof parsed.studentName !== 'string') {
      return null;
    }
    return {
      studentName: parsed.studentName,
      studentClass: typeof parsed.studentClass === 'string' ? parsed.studentClass : '',
      avatarId: typeof parsed.avatarId === 'string' ? parsed.avatarId : 'vulkan',
    };
  } catch {
    return null;
  }
}

export function saveLastStudentProfile(profile: StudentQuizProfile): void {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.setItem(
      QUIZ_PROFILE_STORAGE_KEY,
      JSON.stringify({
        studentName: profile.studentName.trim().slice(0, 80),
        studentClass: profile.studentClass.trim().slice(0, 32),
        avatarId: profile.avatarId,
      })
    );
  } catch {
    // Abaikan kegagalan storage.
  }
}

/**
 * Netralisasi CSV Formula Injection (OWASP).
 * Prefix tanda petik tunggal `'` pada sel yang diawali `=`, `+`, `-`, `@`, `\t`, atau `\r`.
 */
export function sanitizeQuizCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '""';
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  let text = String(value);
  if (CSV_FORMULA_PREFIX_REGEX.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

/**
 * Mengubah daftar percobaan kuis menjadi konten CSV aman (dengan BOM UTF-8 untuk Excel).
 */
export function exportAttemptsToCsv(attempts: QuizAttemptRecord[]): string {
  const sorted = [...attempts].sort(compareQuizAttempts);
  const headers = [
    'Peringkat',
    'Waktu Selesai',
    'Bab Geosfer',
    'ID Game',
    'Judul Game',
    'Nama Siswa',
    'Kelas / Absen',
    'Avatar',
    'Benar',
    'Salah',
    'Total Soal',
    'Skor (%)',
    'Durasi (MM:SS.d)',
    'Durasi (ms)',
  ];

  const rows = sorted.map((item, idx) => {
    const formattedDate = (() => {
      try {
        return new Date(item.createdAt).toLocaleString('id-ID', {
          dateStyle: 'short',
          timeStyle: 'medium',
        });
      } catch {
        return item.createdAt;
      }
    })();

    return [
      idx + 1,
      formattedDate,
      item.sphere.toUpperCase(),
      item.gameId,
      item.gameTitle,
      item.studentName,
      item.studentClass || '-',
      item.avatarId,
      item.correctCount,
      item.wrongCount,
      item.totalQuestions,
      item.scorePercent,
      formatElapsedMs(item.elapsedMs),
      item.elapsedMs,
    ]
      .map((cell) => sanitizeQuizCsvCell(cell))
      .join(',');
  });

  return `\uFEFF${[headers.map((h) => sanitizeQuizCsvCell(h)).join(','), ...rows].join('\r\n')}`;
}

export function downloadQuizAttemptsCsv(
  attempts: QuizAttemptRecord[],
  filename = 'rekap-kuis-atlas-geosfer.csv'
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  const csvContent = exportAttemptsToCsv(attempts);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

// ============================================================
// KONTROL AKSES KUIS (BUKA / KUNCI) — LOCAL ADMIN CONFIG
// ============================================================

function getDefaultLockedState(sphere: SphereQuizCategory): boolean {
  // Mode Lokal (DEV): semua game terbuka untuk pengujian.
  if (import.meta.env.DEV) {
    return false;
  }
  // Mode Produksi (Live): Bab 4 (Litosfer) terbuka; Bab 5 & 6 terkunci sampai dibuka guru.
  return sphere !== 'litosfer';
}

export function getQuizLocks(): Record<string, boolean> {
  if (!canUseStorage()) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(QUIZ_LOCKS_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const result: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'boolean') {
        result[k] = v;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function persistQuizLocks(locks: Record<string, boolean>): void {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.setItem(QUIZ_LOCKS_STORAGE_KEY, JSON.stringify(locks));
  } catch {
    // Abaikan kegagalan storage.
  }
}

export function setQuizLock(gameId: string, locked: boolean): void {
  const locks = getQuizLocks();
  locks[gameId] = locked;
  persistQuizLocks(locks);
}

export function setSphereLock(sphere: SphereQuizCategory, locked: boolean): void {
  const locks = getQuizLocks();
  const sphereGames = getQuizGamesBySphere(sphere);
  for (const game of sphereGames) {
    locks[game.id] = locked;
  }
  persistQuizLocks(locks);
}

export function isGameLocked(gameId: string, sphere: SphereQuizCategory): boolean {
  const locks = getQuizLocks();
  if (Object.prototype.hasOwnProperty.call(locks, gameId)) {
    return locks[gameId];
  }
  return getDefaultLockedState(sphere);
}

// ============================================================
// BANK SOAL KUIS (OVERRIDES CRUD) — LOCAL ADMIN CONFIG
// ============================================================

export interface EditableQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  contextBox?: string;
  timeLimitSec?: number;
  threatLabel?: string;
  layerLabel?: string;
  altitudeKm?: number;
}

interface GameQuestionOverrideEntry {
  /** Peta questionId → versi yang telah diedit */
  edited: Record<string, EditableQuizQuestion>;
  /** Soal baru yang ditambahkan admin */
  added: EditableQuizQuestion[];
  /** Daftar ID soal bawaan yang disembunyikan/dihapus admin */
  deletedIds: string[];
}

type QuizOverridesMap = Record<string, GameQuestionOverrideEntry>;

function loadQuizOverrides(): QuizOverridesMap {
  if (!canUseStorage()) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(QUIZ_OVERRIDES_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    return parsed as QuizOverridesMap;
  } catch {
    return {};
  }
}

function persistQuizOverrides(map: QuizOverridesMap): void {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.setItem(QUIZ_OVERRIDES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Abaikan kegagalan storage.
  }
}

function ensureOverrideEntry(map: QuizOverridesMap, gameId: string): GameQuestionOverrideEntry {
  const existing = map[gameId];
  if (existing && typeof existing === 'object') {
    return {
      edited: existing.edited ?? {},
      added: Array.isArray(existing.added) ? existing.added : [],
      deletedIds: Array.isArray(existing.deletedIds) ? existing.deletedIds : [],
    };
  }
  return { edited: {}, added: [], deletedIds: [] };
}

function sanitizeEditableQuestion(q: EditableQuizQuestion): EditableQuizQuestion {
  const cleanOptions = Array.isArray(q.options)
    ? q.options.map((opt) => String(opt).trim()).filter((opt) => opt.length > 0)
    : [];
  const safeOptions = cleanOptions.length >= 2 ? cleanOptions : ['Opsi A', 'Opsi B'];
  const safeCorrectIndex = Math.min(
    safeOptions.length - 1,
    Math.max(0, Math.round(q.correctIndex))
  );
  return {
    id: q.id.trim() || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    prompt: q.prompt.trim(),
    options: safeOptions,
    correctIndex: safeCorrectIndex,
    explanation: q.explanation.trim(),
    ...(q.contextBox && q.contextBox.trim().length > 0 ? { contextBox: q.contextBox.trim() } : {}),
    timeLimitSec: typeof q.timeLimitSec === 'number' && q.timeLimitSec > 0 ? q.timeLimitSec : 40,
    ...(q.threatLabel ? { threatLabel: q.threatLabel.trim() } : {}),
    ...(q.layerLabel ? { layerLabel: q.layerLabel.trim() } : {}),
    ...(typeof q.altitudeKm === 'number' ? { altitudeKm: q.altitudeKm } : {}),
  };
}

export function supportsQuestionOverrides(game: QuizGameItem): boolean {
  return (
    game.mechanic === 'speed_quiz' ||
    game.mechanic === 'race_sprint' ||
    game.mechanic === 'case_sprint' ||
    game.mechanic === 'rescue_mission' ||
    game.mechanic === 'balloon_ascent' ||
    game.mechanic === 'pipe_puzzle' ||
    game.mechanic === 'gameshow_visual' ||
    game.mechanic === 'lives_visual_quiz' ||
    game.mechanic === 'scenario_decision'
  );
}

export function saveQuestionOverride(gameId: string, question: EditableQuizQuestion): void {
  const map = loadQuizOverrides();
  const entry = ensureOverrideEntry(map, gameId);
  const clean = sanitizeEditableQuestion(question);

  // Hapus dari daftar deletedIds jika sebelumnya dihapus lalu disimpan ulang.
  entry.deletedIds = entry.deletedIds.filter((id) => id !== clean.id);

  const addedIdx = entry.added.findIndex((item) => item.id === clean.id);
  if (addedIdx >= 0) {
    entry.added[addedIdx] = clean;
  } else {
    entry.edited[clean.id] = clean;
  }

  // Jika bukan soal custom lama yang diedit, pastikan tetap tersimpan sebagai `added`
  // bila `id` belum pernah ada pada `edited` sebelumnya dan diawali `custom-`.
  if (clean.id.startsWith('custom-') && addedIdx < 0) {
    delete entry.edited[clean.id];
    entry.added.push(clean);
  }

  map[gameId] = entry;
  persistQuizOverrides(map);
}

export function deleteQuestionOverride(gameId: string, questionId: string): void {
  const map = loadQuizOverrides();
  const entry = ensureOverrideEntry(map, gameId);

  const wasAdded = entry.added.some((item) => item.id === questionId);
  if (wasAdded) {
    entry.added = entry.added.filter((item) => item.id !== questionId);
  } else {
    delete entry.edited[questionId];
    if (!entry.deletedIds.includes(questionId)) {
      entry.deletedIds.push(questionId);
    }
  }

  map[gameId] = entry;
  persistQuizOverrides(map);
}

export function resetGameOverrides(gameId: string): void {
  const map = loadQuizOverrides();
  delete map[gameId];
  persistQuizOverrides(map);
}

/**
 * Menerapkan seluruh editan, tambahan, dan penghapusan soal dari Admin (`localStorage`)
 * ke atas definisi `QuizGameItem` bawaan tanpa mengubah objek aslinya.
 */
export function getEffectiveGame(baseGame: QuizGameItem): QuizGameItem {
  if (!supportsQuestionOverrides(baseGame)) {
    return baseGame;
  }
  const map = loadQuizOverrides();
  const rawEntry = map[baseGame.id];
  if (!rawEntry) {
    return baseGame;
  }
  const entry = ensureOverrideEntry(map, baseGame.id);
  const deletedSet = new Set(entry.deletedIds);

  if (baseGame.mechanic === 'rescue_mission' && baseGame.rescueScenarios) {
    const mergedBase: RescueScenario[] = baseGame.rescueScenarios
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const ov = entry.edited[item.id];
        if (!ov) return item;
        return {
          ...item,
          prompt: ov.prompt,
          options: ov.options,
          correctIndex: ov.correctIndex,
          explanation: ov.explanation,
          timeLimitSec: ov.timeLimitSec ?? item.timeLimitSec,
          threatLabel: ov.threatLabel ?? item.threatLabel,
        };
      });

    const addedScenarios: RescueScenario[] = entry.added
      .filter((ov) => !deletedSet.has(ov.id))
      .map((ov, idx) => ({
        id: ov.id,
        waveNumber: mergedBase.length + idx + 1,
        threatLabel: ov.threatLabel || 'Ancaman Tambahan',
        threatType: 'gempa',
        villageStatus: ov.contextBox || 'Skenario mitigasi tambahan dari Guru.',
        prompt: ov.prompt,
        options: ov.options,
        correctIndex: ov.correctIndex,
        damageOnWrong: 20,
        timeLimitSec: ov.timeLimitSec ?? 40,
        explanation: ov.explanation,
      }));

    const finalScenarios = [...mergedBase, ...addedScenarios];
    return {
      ...baseGame,
      rescueScenarios: finalScenarios,
      questionCount: finalScenarios.length,
    };
  }

  if (baseGame.mechanic === 'balloon_ascent' && baseGame.balloonStages) {
    const mergedBase: BalloonStage[] = baseGame.balloonStages
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const ov = entry.edited[item.id];
        if (!ov) return item;
        return {
          ...item,
          prompt: ov.prompt,
          options: ov.options,
          correctIndex: ov.correctIndex,
          explanation: ov.explanation,
          layerLabel: ov.layerLabel ?? item.layerLabel,
          altitudeKm: ov.altitudeKm ?? item.altitudeKm,
        };
      });

    const addedStages: BalloonStage[] = entry.added
      .filter((ov) => !deletedSet.has(ov.id))
      .map((ov, idx) => ({
        id: ov.id,
        altitudeKm: ov.altitudeKm ?? 100 + (idx + 1) * 10,
        layerLabel: ov.layerLabel || `Pos Tambahan (${100 + (idx + 1) * 10} km)`,
        tempLabel: 'Dinamis',
        prompt: ov.prompt,
        options: ov.options,
        correctIndex: ov.correctIndex,
        explanation: ov.explanation,
      }));

    const finalStages = [...mergedBase, ...addedStages];
    return {
      ...baseGame,
      balloonStages: finalStages,
      questionCount: finalStages.length,
    };
  }

  if (
    (baseGame.mechanic === 'gameshow_visual' || baseGame.mechanic === 'lives_visual_quiz') &&
    baseGame.visualQuestions
  ) {
    const mergedBase: VisualQuizQuestion[] = baseGame.visualQuestions
      .filter((item) => !deletedSet.has(item.id))
      .map((item) => {
        const ov = entry.edited[item.id];
        if (!ov) return item;
        return {
          ...item,
          prompt: ov.prompt,
          options: ov.options,
          correctIndex: ov.correctIndex,
          explanation: ov.explanation,
          contextBox: ov.contextBox ?? item.contextBox,
          timeLimitSec: ov.timeLimitSec ?? item.timeLimitSec ?? 40,
        };
      });

    const addedQuestions: VisualQuizQuestion[] = entry.added
      .filter((ov) => !deletedSet.has(ov.id))
      .map((ov) => ({
        id: ov.id,
        prompt: ov.prompt,
        options: ov.options,
        correctIndex: ov.correctIndex,
        explanation: ov.explanation,
        ...(ov.contextBox ? { contextBox: ov.contextBox } : {}),
        timeLimitSec: ov.timeLimitSec ?? 40,
      }));

    const finalQuestions = [...mergedBase, ...addedQuestions];
    return {
      ...baseGame,
      visualQuestions: finalQuestions,
      questionCount: finalQuestions.length,
    };
  }

  // speed_quiz, race_sprint, case_sprint, pipe_puzzle (verification questions)
  const baseQuestions = baseGame.questions ?? [];
  const mergedBase: ChoiceQuestion[] = baseQuestions
    .filter((item) => !deletedSet.has(item.id))
    .map((item) => {
      const ov = entry.edited[item.id];
      if (!ov) return item;
      return {
        ...item,
        prompt: ov.prompt,
        options: ov.options,
        correctIndex: ov.correctIndex,
        explanation: ov.explanation,
        contextBox: ov.contextBox ?? item.contextBox,
        timeLimitSec: ov.timeLimitSec ?? item.timeLimitSec ?? 40,
      };
    });

  const addedQuestions: ChoiceQuestion[] = entry.added
    .filter((ov) => !deletedSet.has(ov.id))
    .map((ov) => ({
      id: ov.id,
      prompt: ov.prompt,
      options: ov.options,
      correctIndex: ov.correctIndex,
      explanation: ov.explanation,
      ...(ov.contextBox ? { contextBox: ov.contextBox } : {}),
      timeLimitSec: ov.timeLimitSec ?? 40,
    }));

  const finalQuestions = [...mergedBase, ...addedQuestions];
  const puzzleBonus = baseGame.mechanic === 'pipe_puzzle' && baseGame.pipePuzzle ? 1 : 0;

  return {
    ...baseGame,
    questions: finalQuestions,
    questionCount: finalQuestions.length + puzzleBonus,
  };
}

/**
 * Mengembalikan daftar soal yang siap ditampilkan/diedit di panel Admin Bank Soal.
 */
export function getEditableQuestionsForGame(baseGame: QuizGameItem): EditableQuizQuestion[] {
  const effective = getEffectiveGame(baseGame);
  if (effective.mechanic === 'rescue_mission' && effective.rescueScenarios) {
    return effective.rescueScenarios.map((item) => ({
      id: item.id,
      prompt: item.prompt,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      contextBox: item.villageStatus,
      timeLimitSec: item.timeLimitSec,
      threatLabel: item.threatLabel,
    }));
  }
  if (effective.mechanic === 'balloon_ascent' && effective.balloonStages) {
    return effective.balloonStages.map((item) => ({
      id: item.id,
      prompt: item.prompt,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      timeLimitSec: effective.timePerQuestionSec ?? 40,
      layerLabel: item.layerLabel,
      altitudeKm: item.altitudeKm,
    }));
  }
  if (
    (effective.mechanic === 'gameshow_visual' || effective.mechanic === 'lives_visual_quiz') &&
    effective.visualQuestions
  ) {
    return effective.visualQuestions.map((item) => ({
      id: item.id,
      prompt: item.prompt,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      contextBox: item.contextBox,
      timeLimitSec: item.timeLimitSec ?? effective.timePerQuestionSec ?? 40,
    }));
  }
  return (effective.questions ?? []).map((item) => ({
    id: item.id,
    prompt: item.prompt,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    contextBox: item.contextBox,
    timeLimitSec: item.timeLimitSec ?? effective.timePerQuestionSec ?? 40,
  }));
}

/**
 * Push seluruh status kunci kuis ke Cloudflare D1 agar sinkron di semua HP siswa.
 * Menggunakan HttpOnly cookie (`credentials: 'include'`) di produksi dan optional Bearer token di dev.
 */
export async function pushQuizLocksToCloud(accessToken: string | null): Promise<boolean> {
  try {
    const locks = getQuizLocks();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const res = await fetchQuizWithTimeout(`${CLOUDFLARE_QUIZ_API_URL}/api/admin/locks`, {
      method: 'PUT',
      credentials: 'include',
      headers,
      body: JSON.stringify({ locks }),
    });
    if (res.status === 401) {
      notifyAdminSessionExpired();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Push perubahan Bank Soal satu game ke Cloudflare D1 agar langsung berlaku lintas-HP.
 */
export async function pushQuizOverrideToCloud(
  gameId: string,
  accessToken: string | null
): Promise<boolean> {
  try {
    const allOverrides = loadQuizOverrides();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const res = await fetchQuizWithTimeout(
      `${CLOUDFLARE_QUIZ_API_URL}/api/admin/overrides/${encodeURIComponent(gameId)}`,
      {
        method: 'PUT',
        credentials: 'include',
        headers,
        body: JSON.stringify({ override: allOverrides[gameId] ?? {} }),
      }
    );
    if (res.status === 401) {
      notifyAdminSessionExpired();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

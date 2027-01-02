import type { SphereId, TaskAssignmentMeta, TaskQuestionItem } from '../types/geosfer';

export const CLOUDFLARE_API_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_CLOUDFLARE_QUIZ_API_URL as string | undefined)?.replace(/\/$/, '') ||
    'https://geosfer-quiz-api.shinehighschool.workers.dev'
  : '';

const ADMIN_TOKEN_STORAGE_KEY = 'atlas_geosfer_cf_admin_token_v1';
const ADMIN_USER_STORAGE_KEY = 'atlas_geosfer_cf_admin_user_v1';
const ADMIN_SESSION_EXPIRED_EVENT = 'agp:admin-session-expired';
const DEFAULT_REQUEST_TIMEOUT_MS = 15000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS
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

export type TaskSphereCategory = TaskAssignmentMeta['sphere'];
export type StudentAnswerMap = Record<string, number | string>;

export interface PortalStatusSnapshot {
  globalPortalOpen: boolean;
  portalNote: string | null;
  updatedAt: string | null;
  assignments: TaskAssignmentMeta[];
}

export interface StudentSubmissionPayload {
  assignmentId: string;
  assignmentTitle?: string;
  studentName: string;
  studentClass: string;
  studentNisn: string;
  examDate?: string;
  cheatViolations?: number;
  violationLog?: string[];
  examToken?: string;
  answers: StudentAnswerMap;
  questions?: TaskQuestionItem[];
}

export interface SubmissionReviewItem {
  questionId: string;
  orderNum: number;
  prompt: string;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
}

export interface SubmissionReceipt {
  ok: true;
  submissionId: string;
  autoScore: number;
  maxObjectiveScore: number;
  correctCount?: number;
  wrongCount?: number;
  totalObjective?: number;
  review?: SubmissionReviewItem[];
  submittedAt: string;
  studentName: string;
  studentClass: string;
  studentNisn: string;
  assignmentTitle: string;
}

export interface StudentSubmissionRecord {
  id: string;
  assignmentId: string;
  studentName: string;
  studentClass: string;
  studentNisn: string;
  examDate?: string | null;
  cheatViolations?: number;
  answers: StudentAnswerMap;
  autoScore: number;
  maxObjectiveScore: number;
  teacherScore: number | null;
  teacherFeedback: string | null;
  status: 'terkirim' | 'dinilai';
  submittedAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  action: string;
  targetId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AdminSessionInfo {
  isAdmin: boolean;
  userId: string | null;
  email: string | null;
}

export interface GradeSubmissionInput {
  submissionId: string;
  assignmentId: string;
  studentName: string;
  teacherScore: number;
  maxPoints: number;
  teacherFeedback: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NISN_REGEX = /^\d{4,15}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_NAME_REGEX = /^[^\u0000-\u001F<>]{2,80}$/;
const SAFE_CLASS_REGEX = /^[^\u0000-\u001F<>]{2,24}$/;
const CSV_FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]|^\s+[=+\-@\t\r]/;

const VALID_SPHERES: ReadonlySet<string> = new Set([
  'litosfer',
  'atmosfer',
  'hidrosfer',
  'evaluasi',
  'ant-bab2',
  'ant-bab3',
  'pkn-bab3',
  'pkn-bab4',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function getStoredAdminToken(): string | null {
  if (!import.meta.env.DEV) return null;
  try {
    return typeof window !== 'undefined'
      ? window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)
      : null;
  } catch {
    return null;
  }
}

function storeAdminSession(token: string | null, info: AdminSessionInfo): void {
  try {
    if (typeof window === 'undefined') return;
    if (info.isAdmin) {
      if (import.meta.env.DEV && token) {
        window.localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
      }
      window.localStorage.setItem(ADMIN_USER_STORAGE_KEY, JSON.stringify(info));
    } else {
      window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(ADMIN_USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  for (const listener of authListeners) {
    listener(info);
  }
}

const authListeners = new Set<(info: AdminSessionInfo) => void>();
const portalSyncListeners = new Set<() => void>();
let portalPollTimer: number | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, () => {
    for (const listener of authListeners) {
      listener({ isAdmin: false, userId: null, email: null });
    }
  });
}

function notifyPortalChanged(): void {
  for (const listener of portalSyncListeners) {
    listener();
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  includeAuth = false,
  timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (includeAuth) {
    const token = getStoredAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  const res = await fetchWithTimeout(
    `${CLOUDFLARE_API_URL}${path}`,
    {
      ...options,
      credentials: 'include',
      headers,
    },
    timeoutMs
  );
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }
  if (!res.ok) {
    const msg =
      isRecord(payload) && typeof payload.error === 'string'
        ? payload.error
        : `Permintaan gagal (${res.status}).`;
    if (res.status === 401 && includeAuth) {
      storeAdminSession(null, { isAdmin: false, userId: null, email: null });
      try {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(ADMIN_SESSION_EXPIRED_EVENT));
        }
      } catch {
        // ignore event dispatch errors
      }
    }
    throw new Error(msg);
  }
  return payload as T;
}

export function formatTaskServiceError(error: unknown, fallbackMessage: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    const lower = error.message.toLowerCase();
    if (error.name === 'AbortError' || lower.includes('aborted')) {
      return 'Permintaan ke server melebihi batas waktu. Periksa koneksi internet Anda lalu coba lagi.';
    }
    if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
      return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
    }
    return error.message.trim();
  }
  return fallbackMessage;
}

function parseSphereCategory(raw: unknown): TaskSphereCategory {
  if (typeof raw === 'string' && VALID_SPHERES.has(raw)) {
    return raw as TaskSphereCategory;
  }
  return 'evaluasi';
}

function mapRowToAssignmentMeta(row: Record<string, unknown>): TaskAssignmentMeta {
  const sphere = parseSphereCategory(row.sphere);
  const rawSubj = typeof row.subject_id === 'string' ? row.subject_id : '';
  const subjectId: TaskAssignmentMeta['subjectId'] =
    rawSubj === 'geografi' || rawSubj === 'antropologi' || rawSubj === 'pkn'
      ? rawSubj
      : sphere === 'ant-bab2' || sphere === 'ant-bab3'
        ? 'antropologi'
        : sphere === 'pkn-bab3' || sphere === 'pkn-bab4'
          ? 'pkn'
          : 'geografi';
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    sphere,
    subjectId,
    title: String(row.title ?? 'Misi Eksplorasi Kelas X'),
    subtitle: String(row.subtitle ?? ''),
    estimatedMinutes: Number(row.estimated_minutes ?? 30),
    totalPoints: Number(row.total_points ?? 100),
    isOpen: Boolean(row.is_open),
    teacherNote: typeof row.teacher_note === 'string' ? row.teacher_note : null,
    openedAt: typeof row.opened_at === 'string' ? row.opened_at : null,
    dueAt: typeof row.due_at === 'string' ? row.due_at : null,
    requiresToken: Boolean(row.requires_token),
    accessToken: typeof row.access_token === 'string' ? row.access_token : null,
  };
}

function mapRowToQuestionItem(row: Record<string, unknown>): TaskQuestionItem {
  const validTypes = new Set([
    'multiple_choice',
    'true_false',
    'matching',
    'short_analysis',
    'essay',
  ]);
  const qType = (
    typeof row.question_type === 'string' && validTypes.has(row.question_type)
      ? row.question_type
      : 'multiple_choice'
  ) as TaskQuestionItem['questionType'];
  const rawOptions = row.options;
  const parsedOptions = Array.isArray(rawOptions)
    ? rawOptions.map((item) => (typeof item === 'string' ? item : JSON.stringify(item)))
    : undefined;
  const rawLefts = row.matching_lefts;
  const rawRights = row.matching_rights;
  const matchingLefts = Array.isArray(rawLefts) ? rawLefts.map(String) : undefined;
  const matchingRights = Array.isArray(rawRights) ? rawRights.map(String) : undefined;

  return {
    id: String(row.id ?? ''),
    assignmentId: String(row.assignment_id ?? ''),
    orderNum: Number(row.order_num ?? 1),
    questionType: qType,
    prompt: String(row.prompt ?? ''),
    contextData:
      typeof row.context_data === 'string' && row.context_data.trim().length > 0
        ? row.context_data
        : undefined,
    options: parsedOptions,
    matchingLefts,
    matchingRights,
    points: Number(row.points ?? 10),
  };
}

function mapRowToSubmissionRecord(row: Record<string, unknown>): StudentSubmissionRecord {
  const parsedAnswers: StudentAnswerMap = {};
  if (isRecord(row.answers)) {
    for (const [key, val] of Object.entries(row.answers)) {
      if (typeof val === 'number' || typeof val === 'string') {
        parsedAnswers[key] = val;
      }
    }
  }

  return {
    id: String(row.id ?? ''),
    assignmentId: String(row.assignment_id ?? ''),
    studentName: String(row.student_name ?? ''),
    studentClass: String(row.student_class ?? ''),
    studentNisn: String(row.student_nisn ?? ''),
    examDate: typeof row.exam_date === 'string' ? row.exam_date : null,
    cheatViolations: typeof row.cheat_violations === 'number' ? row.cheat_violations : 0,
    answers: parsedAnswers,
    autoScore: Number(row.auto_score ?? 0),
    maxObjectiveScore: Number(row.max_objective_score ?? 0),
    teacherScore:
      typeof row.teacher_score === 'number' && !Number.isNaN(row.teacher_score)
        ? row.teacher_score
        : null,
    teacherFeedback: typeof row.teacher_feedback === 'string' ? row.teacher_feedback : null,
    status: row.status === 'dinilai' ? 'dinilai' : 'terkirim',
    submittedAt:
      typeof row.submitted_at === 'string' ? row.submitted_at : new Date().toISOString(),
  };
}

function mapRowToAuditLog(row: Record<string, unknown>): AuditLogRecord {
  return {
    id: String(row.id ?? ''),
    actorId: typeof row.actor_id === 'string' ? row.actor_id : null,
    action: String(row.action ?? ''),
    targetId: typeof row.target_id === 'string' ? row.target_id : null,
    metadata: isRecord(row.metadata) ? row.metadata : {},
    createdAt: typeof row.created_at === 'string' ? row.created_at : new Date().toISOString(),
  };
}

export async function fetchPortalStatus(): Promise<PortalStatusSnapshot> {
  const data = await apiRequest<{
    globalPortalOpen: boolean;
    portalNote: string | null;
    updatedAt: string | null;
    assignments: Record<string, unknown>[];
  }>('/api/portal/status');

  return {
    globalPortalOpen: Boolean(data.globalPortalOpen),
    portalNote: data.portalNote ?? null,
    updatedAt: data.updatedAt ?? null,
    assignments: Array.isArray(data.assignments)
      ? data.assignments.filter(isRecord).map(mapRowToAssignmentMeta)
      : [],
  };
}

export async function fetchAssignmentQuestions(assignmentId: string): Promise<TaskQuestionItem[]> {
  const cleanId = assignmentId.trim();
  if (!isValidUuid(cleanId)) return [];

  const data = await apiRequest<{ questions: Record<string, unknown>[] }>(
    `/api/portal/assignments/${encodeURIComponent(cleanId)}/questions`,
    {},
    Boolean(getStoredAdminToken())
  );

  return Array.isArray(data.questions)
    ? data.questions.filter(isRecord).map(mapRowToQuestionItem)
    : [];
}

export async function unlockAssignmentWithToken(
  assignmentId: string,
  token: string
): Promise<{ examToken: string; questions: TaskQuestionItem[] }> {
  const cleanId = assignmentId.trim();
  const data = await apiRequest<{
    ok: boolean;
    examToken: string;
    questions: Record<string, unknown>[];
  }>(`/api/portal/assignments/${encodeURIComponent(cleanId)}/unlock`, {
    method: 'POST',
    body: JSON.stringify({ token: token.trim().toUpperCase() }),
  });

  return {
    examToken: data.examToken ?? '',
    questions: Array.isArray(data.questions)
      ? data.questions.filter(isRecord).map(mapRowToQuestionItem)
      : [],
  };
}

export interface AdminBlockTestQuestion {
  id: string;
  assignmentId: string;
  orderNum: number;
  questionType: 'multiple_choice' | 'true_false' | 'matching' | 'short_analysis' | 'essay';
  prompt: string;
  contextData: string;
  options: string[];
  points: number;
  correctIndex: number;
  modelAnswer: string;
}

export async function updateAssignmentSettings(
  assignmentId: string,
  estimatedMinutes: number,
  teacherNote?: string | null
): Promise<{ estimatedMinutes: number }> {
  const res = await apiRequest<{ ok: boolean; estimatedMinutes: number }>(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/settings`,
    {
      method: 'PUT',
      body: JSON.stringify({ estimatedMinutes, teacherNote: teacherNote ?? null }),
    },
    true
  );
  notifyPortalChanged();
  return { estimatedMinutes: res.estimatedMinutes };
}

export async function fetchAdminAssignmentQuestions(
  assignmentId: string
): Promise<AdminBlockTestQuestion[]> {
  const data = await apiRequest<{ questions: AdminBlockTestQuestion[] }>(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/questions`,
    {},
    true
  );
  return Array.isArray(data.questions) ? data.questions : [];
}

export async function addAdminBlockTestQuestion(
  assignmentId: string,
  payload: Omit<AdminBlockTestQuestion, 'id' | 'assignmentId' | 'orderNum'>
): Promise<{ id: string; orderNum: number }> {
  return apiRequest<{ ok: boolean; id: string; orderNum: number }>(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/questions`,
    { method: 'POST', body: JSON.stringify(payload) },
    true
  );
}

export async function updateAdminBlockTestQuestion(
  assignmentId: string,
  questionId: string,
  payload: Omit<AdminBlockTestQuestion, 'id' | 'assignmentId' | 'orderNum'>
): Promise<void> {
  await apiRequest(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/questions/${encodeURIComponent(questionId.trim())}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    true
  );
}

export async function deleteAdminBlockTestQuestion(
  assignmentId: string,
  questionId: string
): Promise<void> {
  await apiRequest(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/questions/${encodeURIComponent(questionId.trim())}`,
    { method: 'DELETE' },
    true
  );
}

export async function fetchAdminAssignments(): Promise<TaskAssignmentMeta[]> {
  const data = await apiRequest<{ assignments: Record<string, unknown>[] }>(
    '/api/admin/assignments',
    {},
    true
  );
  return Array.isArray(data.assignments)
    ? data.assignments.filter(isRecord).map(mapRowToAssignmentMeta)
    : [];
}

export async function updateAssignmentToken(
  assignmentId: string,
  payload: { accessToken?: string; rotate?: boolean; requiresToken?: boolean }
): Promise<{ accessToken: string | null; requiresToken: boolean }> {
  const data = await apiRequest<{
    ok: boolean;
    accessToken: string | null;
    requiresToken: boolean;
  }>(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/token`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
  notifyPortalChanged();
  return {
    accessToken: data.accessToken ?? null,
    requiresToken: Boolean(data.requiresToken),
  };
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<string> {
  const res = await apiRequest<{ ok: boolean; message?: string }>(
    '/api/auth/change-password',
    {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    },
    true
  );
  return res.message ?? 'Kata sandi Guru berhasil diperbarui.';
}

export async function submitStudentAssignment(
  payload: StudentSubmissionPayload
): Promise<SubmissionReceipt> {
  const cleanAssignmentId = payload.assignmentId.trim();
  const cleanName = payload.studentName.trim();
  const cleanClass = payload.studentClass.trim();
  const cleanNisn = payload.studentNisn.trim();

  if (!isValidUuid(cleanAssignmentId)) {
    throw new Error('ID paket tugas tidak valid.');
  }
  if (!SAFE_NAME_REGEX.test(cleanName)) {
    throw new Error('Nama siswa wajib 2–80 karakter tanpa simbol HTML.');
  }
  if (!SAFE_CLASS_REGEX.test(cleanClass)) {
    throw new Error('Kelas wajib 2–24 karakter (contoh: X-A).');
  }
  if (!NISN_REGEX.test(cleanNisn)) {
    throw new Error('NISN / No. Induk wajib berupa 4–15 digit angka.');
  }

  return apiRequest<SubmissionReceipt>('/api/portal/submit', {
    method: 'POST',
    body: JSON.stringify({
      assignmentId: cleanAssignmentId,
      studentName: cleanName,
      studentClass: cleanClass,
      studentNisn: cleanNisn,
      examDate: payload.examDate ?? new Date().toISOString().slice(0, 10),
      cheatViolations: payload.cheatViolations ?? 0,
      violationLog: payload.violationLog ?? [],
      examToken: payload.examToken ?? '',
      answers: payload.answers,
    }),
  });
}

export function subscribeToPortalRealtime(onPortalChanged: () => void): () => void {
  portalSyncListeners.add(onPortalChanged);
  if (portalPollTimer === null && typeof window !== 'undefined') {
    portalPollTimer = window.setInterval(notifyPortalChanged, 45000);
  }
  return () => {
    portalSyncListeners.delete(onPortalChanged);
    if (portalSyncListeners.size === 0 && portalPollTimer !== null) {
      window.clearInterval(portalPollTimer);
      portalPollTimer = null;
    }
  };
}

export async function checkIsCurrentAdmin(): Promise<boolean> {
  const session = await getCurrentAdminSession();
  return session.isAdmin;
}

export async function getCurrentAdminSession(): Promise<AdminSessionInfo> {
  try {
    const res = await apiRequest<AdminSessionInfo>('/api/auth/me', {}, true);
    if (!res.isAdmin) {
      storeAdminSession(null, { isAdmin: false, userId: null, email: null });
      return { isAdmin: false, userId: null, email: null };
    }
    return res;
  } catch {
    return { isAdmin: false, userId: null, email: null };
  }
}

export async function signInAdmin(
  email: string,
  password: string,
  turnstileToken?: string
): Promise<AdminSessionInfo> {
  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Format alamat email Guru tidak valid.');
  }
  if (password.length < 6) {
    throw new Error('Kata sandi wajib diisi minimal 6 karakter.');
  }

  const res = await apiRequest<{
    ok: boolean;
    token: string;
    user: { id: string; email: string; fullName: string };
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: cleanEmail, password, turnstileToken }),
  });

  const info: AdminSessionInfo = {
    isAdmin: true,
    userId: res.user.id,
    email: res.user.email,
  };
  storeAdminSession(res.token, info);
  return info;
}

export async function signOutAdmin(): Promise<void> {
  try {
    await fetchWithTimeout(
      `${CLOUDFLARE_API_URL}/api/auth/logout`,
      {
        method: 'POST',
        credentials: 'include',
      },
      8000
    );
  } catch {
    // ignore
  }
  storeAdminSession(null, { isAdmin: false, userId: null, email: null });
}

export function watchAdminAuthState(
  onSessionChanged: (sessionInfo: AdminSessionInfo) => void
): () => void {
  authListeners.add(onSessionChanged);
  return () => {
    authListeners.delete(onSessionChanged);
  };
}

export async function adminToggleGlobalPortal(
  isOpen: boolean,
  note?: string | null
): Promise<boolean> {
  const res = await apiRequest<{ globalPortalOpen: boolean }>(
    '/api/admin/portal/global',
    {
      method: 'POST',
      body: JSON.stringify({ isOpen, note: note?.trim().slice(0, 500) || null }),
    },
    true
  );
  notifyPortalChanged();
  return Boolean(res.globalPortalOpen);
}

export async function adminToggleAssignment(
  assignmentId: string,
  isOpen: boolean,
  teacherNote?: string | null
): Promise<boolean> {
  const res = await apiRequest<{ isOpen: boolean }>(
    `/api/admin/assignments/${encodeURIComponent(assignmentId.trim())}/toggle`,
    {
      method: 'POST',
      body: JSON.stringify({ isOpen, note: teacherNote?.trim().slice(0, 1000) || null }),
    },
    true
  );
  notifyPortalChanged();
  return Boolean(res.isOpen);
}

export async function fetchStudentSubmissions(
  assignmentId?: string
): Promise<StudentSubmissionRecord[]> {
  const qs =
    assignmentId && isValidUuid(assignmentId)
      ? `?assignmentId=${encodeURIComponent(assignmentId)}`
      : '';
  const data = await apiRequest<{ submissions: Record<string, unknown>[] }>(
    `/api/admin/submissions${qs}`,
    {},
    true
  );
  return Array.isArray(data.submissions)
    ? data.submissions.filter(isRecord).map(mapRowToSubmissionRecord)
    : [];
}

export async function gradeStudentSubmission(input: GradeSubmissionInput): Promise<void> {
  const cleanSubmissionId = input.submissionId.trim();
  if (!isValidUuid(cleanSubmissionId)) {
    throw new Error('ID pengumpulan siswa tidak valid.');
  }
  const safeMax = Math.max(100, input.maxPoints);
  if (
    typeof input.teacherScore !== 'number' ||
    Number.isNaN(input.teacherScore) ||
    input.teacherScore < 0 ||
    input.teacherScore > safeMax
  ) {
    throw new Error(`Skor penilaian wajib berupa angka antara 0 hingga ${safeMax}.`);
  }

  await apiRequest(
    `/api/admin/submissions/${encodeURIComponent(cleanSubmissionId)}/grade`,
    {
      method: 'PUT',
      body: JSON.stringify({
        teacherScore: Math.round(input.teacherScore),
        teacherFeedback: input.teacherFeedback.trim().slice(0, 2000),
        studentName: input.studentName.slice(0, 80),
      }),
    },
    true
  );
}

export async function fetchAuditLogs(limit = 60): Promise<AuditLogRecord[]> {
  const data = await apiRequest<{ logs: Record<string, unknown>[] }>(
    '/api/admin/audit-logs',
    {},
    true
  );
  return Array.isArray(data.logs)
    ? data.logs.slice(0, Math.min(Math.max(1, limit), 200)).filter(isRecord).map(mapRowToAuditLog)
    : [];
}

export function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '""';
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return value ? '"Ya"' : '"Tidak"';
  let text = String(value);
  if (CSV_FORMULA_PREFIX_REGEX.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildSubmissionsCsvContent(
  submissions: StudentSubmissionRecord[],
  assignmentsById: Map<string, TaskAssignmentMeta>
): string {
  const headers = [
    'Waktu Pengumpulan (WIB)',
    'Paket Tugas',
    'Bab Geosfer',
    'Nama Siswa',
    'Kelas',
    'NISN',
    'Skor Objektif Otomatis',
    'Skor Maks Objektif',
    'Nilai Akhir Guru',
    'Status Penilaian',
    'Umpan Balik Guru',
  ];

  const headerLine = headers.map((col) => sanitizeCsvCell(col)).join(',');
  const rows = submissions.map((sub) => {
    const assignment = assignmentsById.get(sub.assignmentId);
    const formattedDate = new Date(sub.submittedAt).toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const nisnSafeText = `'${sub.studentNisn}`;
    const finalScoreValue = sub.teacherScore !== null ? sub.teacherScore : sub.autoScore;

    return [
      sanitizeCsvCell(formattedDate),
      sanitizeCsvCell(assignment?.title ?? sub.assignmentId),
      sanitizeCsvCell(assignment?.sphere ?? '-'),
      sanitizeCsvCell(sub.studentName),
      sanitizeCsvCell(sub.studentClass),
      sanitizeCsvCell(nisnSafeText),
      sanitizeCsvCell(sub.autoScore),
      sanitizeCsvCell(sub.maxObjectiveScore),
      sanitizeCsvCell(finalScoreValue),
      sanitizeCsvCell(sub.status === 'dinilai' ? 'Sudah Dinilai Guru' : 'Terkirim (Skor Awal)'),
      sanitizeCsvCell(sub.teacherFeedback ?? ''),
    ].join(',');
  });

  return `\uFEFF${[headerLine, ...rows].join('\r\n')}`;
}

export function downloadSubmissionsCsv(
  submissions: StudentSubmissionRecord[],
  assignments: TaskAssignmentMeta[],
  filenamePrefix = 'Rekap-Nilai-Geosfer-Kelas10'
): void {
  const assignmentsMap = new Map<string, TaskAssignmentMeta>(
    assignments.map((item) => [item.id, item])
  );
  const csvContent = buildSubmissionsCsvContent(submissions, assignmentsMap);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const objectUrl = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safePrefix = filenamePrefix.replace(/[^a-zA-Z0-9_-]/g, '-');
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = `${safePrefix}-${dateStamp}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(objectUrl);
}

// ── REAL-TIME EXAM SESSION & PROCTOR DASHBOARD API ───────────────────────────

export type ExamSessionStatus = 'IN_PROGRESS' | 'LOCKED' | 'SUBMITTED' | 'FORCE_SUBMITTED';

export interface ExamSessionInfo {
  id: string;
  assignmentId: string;
  sessionToken: string;
  status: ExamSessionStatus;
  lockedReason: string | null;
  violationCount: number;
  currentQuestionNo: number;
  answeredCount: number;
  totalQuestions: number;
  startedAt: string;
  expiresAt: string;
  studentName: string;
  studentClass: string;
  studentNisn: string;
  examDate: string;
}

export interface ExamNotificationItem {
  id: string;
  assignmentId: string;
  targetSessionId: string | null;
  type: 'INFO' | 'WARNING' | 'URGENT';
  message: string;
  requireAck: boolean;
  createdAt: string;
}

export interface StartExamSessionResponse {
  ok: true;
  resumed: boolean;
  rebound?: boolean;
  serverNow: string;
  session: ExamSessionInfo;
  questions: TaskQuestionItem[];
  answers: StudentAnswerMap;
  notifications: ExamNotificationItem[];
}

export interface ExamHeartbeatResponse {
  ok: true;
  status: ExamSessionStatus;
  lockedReason?: string | null;
  violationCount?: number;
  autoSubmitted?: boolean;
  serverNow: string;
  expiresAt?: string;
  receipt?: SubmissionReceipt;
  notifications: ExamNotificationItem[];
}

export interface ProctorViolationSummary {
  eventType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  durationMs: number | null;
  createdAt: string;
}

export interface ProctorSessionRow {
  id: string;
  assignmentId: string;
  studentName: string;
  studentClass: string;
  studentNisn: string;
  examDate: string;
  status: ExamSessionStatus;
  isOnline: boolean;
  currentSection: string;
  currentQuestionNo: number;
  answeredCount: number;
  totalQuestions: number;
  violationCount: number;
  lockedReason: string | null;
  allowRebind: boolean;
  startedAt: string;
  expiresAt: string;
  lastHeartbeatAt: string;
  submissionId: string | null;
  lastViolation: ProctorViolationSummary | null;
}

export interface ProctorKpiSummary {
  total: number;
  online: number;
  offline: number;
  warning: number;
  locked: number;
  submitted: number;
}

export interface ExamSecurityLogItem {
  id: string;
  eventType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  durationMs: number | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface ProctorNotificationRecord {
  id: string;
  assignmentId?: string;
  targetSessionId?: string | null;
  targetStudentName?: string | null;
  type: 'INFO' | 'WARNING' | 'URGENT';
  message: string;
  requireAck: boolean;
  readCount?: number;
  readAt?: string | null;
  createdAt: string;
}

async function examApiRequest<T>(
  path: string,
  sessionToken: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Exam-Session': sessionToken,
    ...(options.headers as Record<string, string> | undefined),
  };
  const res = await fetchWithTimeout(
    `${CLOUDFLARE_API_URL}${path}`,
    {
      ...options,
      credentials: 'include',
      headers,
    },
    timeoutMs
  );
  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }
  if (!res.ok) {
    const msg =
      isRecord(payload) && typeof payload.error === 'string'
        ? payload.error
        : `Permintaan ujian gagal (${res.status}).`;
    throw new Error(msg);
  }
  return payload as T;
}

export async function startExamSession(payload: {
  assignmentId: string;
  studentName: string;
  studentClass: string;
  studentNisn: string;
  examDate: string;
  token?: string;
  existingSessionToken?: string;
  deviceInfo?: Record<string, unknown>;
}): Promise<StartExamSessionResponse> {
  const data = await apiRequest<{
    ok: true;
    resumed: boolean;
    rebound?: boolean;
    serverNow: string;
    session: ExamSessionInfo;
    questions: Record<string, unknown>[];
    answers: StudentAnswerMap;
    notifications: ExamNotificationItem[];
  }>('/api/exam/start', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    ...data,
    questions: Array.isArray(data.questions)
      ? data.questions.filter(isRecord).map(mapRowToQuestionItem)
      : [],
    answers: isRecord(data.answers) ? (data.answers as StudentAnswerMap) : {},
    notifications: Array.isArray(data.notifications) ? data.notifications : [],
  };
}

export async function sendExamHeartbeat(
  sessionToken: string,
  payload: {
    currentSection?: string;
    currentQuestionNo: number;
    answeredCount: number;
    isFullscreen: boolean;
  }
): Promise<ExamHeartbeatResponse> {
  return examApiRequest<ExamHeartbeatResponse>('/api/exam/heartbeat', sessionToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function saveExamAnswer(
  sessionToken: string,
  payload: { questionId: string; answerValue: number | string; currentQuestionNo: number }
): Promise<{ ok: true; savedAt: string; answeredCount: number }> {
  return examApiRequest('/api/exam/answer', sessionToken, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function reportExamViolation(
  sessionToken: string,
  payload: {
    eventType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    durationMs?: number;
    metadata?: Record<string, unknown>;
  }
): Promise<{
  ok: true;
  violationCount: number;
  status: ExamSessionStatus;
  lockedReason: string | null;
}> {
  return examApiRequest('/api/exam/violation', sessionToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function ackExamNotification(
  sessionToken: string,
  notificationId: string
): Promise<void> {
  await examApiRequest(
    `/api/exam/notifications/${encodeURIComponent(notificationId)}/ack`,
    sessionToken,
    { method: 'POST' }
  );
}

export async function submitExamSession(
  sessionToken: string,
  answers: StudentAnswerMap
): Promise<SubmissionReceipt> {
  return examApiRequest<SubmissionReceipt>('/api/exam/submit', sessionToken, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  });
}

export async function fetchProctorSessions(
  assignmentId?: string
): Promise<{ kpi: ProctorKpiSummary; sessions: ProctorSessionRow[]; serverNow: string }> {
  const qs = assignmentId ? `?assignmentId=${encodeURIComponent(assignmentId)}` : '';
  return apiRequest(`/api/admin/proctor/sessions${qs}`, {}, true);
}

export async function fetchProctorSessionLogs(
  sessionId: string
): Promise<{ logs: ExamSecurityLogItem[]; notifications: ProctorNotificationRecord[] }> {
  return apiRequest(
    `/api/admin/proctor/sessions/${encodeURIComponent(sessionId)}/logs`,
    {},
    true
  );
}

export async function proctorLockSession(sessionId: string, reason?: string): Promise<void> {
  await apiRequest(
    `/api/admin/proctor/sessions/${encodeURIComponent(sessionId)}/lock`,
    { method: 'POST', body: JSON.stringify({ reason: reason ?? '' }) },
    true
  );
}

export async function proctorUnlockSession(
  sessionId: string,
  opts: { resetStrikes?: boolean; allowRebind?: boolean } = {}
): Promise<void> {
  await apiRequest(
    `/api/admin/proctor/sessions/${encodeURIComponent(sessionId)}/unlock`,
    { method: 'POST', body: JSON.stringify(opts) },
    true
  );
}

export async function proctorForceSubmitSession(
  sessionId: string,
  reason?: string
): Promise<SubmissionReceipt> {
  const res = await apiRequest<{ ok: true; receipt: SubmissionReceipt }>(
    `/api/admin/proctor/sessions/${encodeURIComponent(sessionId)}/force-submit`,
    { method: 'POST', body: JSON.stringify({ reason: reason ?? '' }) },
    true
  );
  return res.receipt;
}

export async function proctorSendNotification(payload: {
  assignmentId: string;
  targetSessionId?: string | null;
  type: 'INFO' | 'WARNING' | 'URGENT';
  message: string;
  requireAck?: boolean;
}): Promise<void> {
  await apiRequest(
    '/api/admin/proctor/notifications',
    { method: 'POST', body: JSON.stringify(payload) },
    true
  );
}

export async function fetchProctorNotifications(
  assignmentId?: string
): Promise<ProctorNotificationRecord[]> {
  const qs = assignmentId ? `?assignmentId=${encodeURIComponent(assignmentId)}` : '';
  const data = await apiRequest<{ notifications: ProctorNotificationRecord[] }>(
    `/api/admin/proctor/notifications${qs}`,
    {},
    true
  );
  return Array.isArray(data.notifications) ? data.notifications : [];
}

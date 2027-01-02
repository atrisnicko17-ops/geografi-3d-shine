import type {
  AdminStudentAccountRow,
  CalendarCategory,
  CalendarEventItem,
  LearningProgressItem,
  ProgressStatus,
  StudentAccountProfile,
  StudentActivityRow,
  StudentExamHistoryItem,
  StudentQuizHistoryItem,
  SubjectId,
} from '../types/portal';

// Production uses Vercel first-party rewrite (/api/* -> Worker) so HttpOnly cookies stay first-party.
const API_BASE = import.meta.env.DEV
  ? (import.meta.env.VITE_CLOUDFLARE_API_URL as string | undefined)?.replace(/\/$/, '') ||
    'https://geosfer-quiz-api.shinehighschool.workers.dev'
  : '';

const STUDENT_TOKEN_KEY = 'antrogeopkn10_student_token';
const STUDENT_PROFILE_KEY = 'antrogeopkn10_student_profile';
const ADMIN_TOKEN_KEY = 'atlas_geosfer_cf_admin_token_v1';
const ADMIN_USER_KEY = 'atlas_geosfer_cf_admin_user_v1';
const DEFAULT_REQUEST_TIMEOUT_MS = 15000;

export const STUDENT_SESSION_EXPIRED_EVENT = 'agp:student-session-expired';
export const ADMIN_SESSION_EXPIRED_EVENT = 'agp:admin-session-expired';

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function handleStudentUnauthorized(): void {
  clearStudentSession();
  try {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(STUDENT_SESSION_EXPIRED_EVENT));
    }
  } catch {
    // ignore event dispatch errors
  }
}

function handleAdminUnauthorized(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      window.localStorage.removeItem(ADMIN_USER_KEY);
      window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      window.dispatchEvent(new CustomEvent(ADMIN_SESSION_EXPIRED_EVENT));
    }
  } catch {
    // ignore storage/event errors
  }
}

export interface BulkStudentCredential {
  nisn: string;
  fullName: string;
  className: string;
  pin: string | null;
  status: 'created' | 'updated';
}

export interface AdminActivitySnapshot {
  students: Array<{
    nisn: string;
    full_name: string;
    class_name: string;
    photo_data_url: string | null;
    must_change_pin: number;
    updated_at: string;
  }>;
  activities: StudentActivityRow[];
  quizStats: Array<{ student_nisn: string; quiz_count: number; avg_quiz: number }>;
  examStats: Array<{ student_nisn: string; exam_count: number }>;
}

export interface AdminMonitoringSnapshot {
  checkedAt: string;
  features: {
    turnstileEnabled: boolean;
    r2Enabled: boolean;
    maxLoginStrikes: number;
  };
  counts: {
    students: number;
    activities: number;
    quizAttempts: number;
    submissions: number;
    assignments: number;
    calendarEvents: number;
    auditLogs: number;
    errorLogs24h: number;
  };
  errorLogs: Array<{
    id: string;
    source: string;
    path: string;
    status_code: number;
    message: string;
    created_at: string;
  }>;
}

export function getStudentToken(): string | null {
  try {
    return import.meta.env.DEV ? window.localStorage.getItem(STUDENT_TOKEN_KEY) : null;
  } catch {
    return null;
  }
}

export function getCachedStudentProfile(): StudentAccountProfile | null {
  try {
    const raw = window.localStorage.getItem(STUDENT_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StudentAccountProfile;
  } catch {
    return null;
  }
}

function saveCachedProfile(profile: StudentAccountProfile): void {
  try {
    // Only non-sensitive profile metadata is cached locally; auth uses HttpOnly cookie in prod.
    window.localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function clearStudentSession(): void {
  try {
    window.localStorage.removeItem(STUDENT_TOKEN_KEY);
    window.localStorage.removeItem(STUDENT_PROFILE_KEY);
  } catch {
    // ignore
  }
}

function studentAuthHeaders(): Record<string, string> {
  const tok = getStudentToken();
  return tok ? { 'X-Student-Token': tok } : {};
}

function getAdminAuthHeader(): Record<string, string> {
  if (!import.meta.env.DEV) return {};
  try {
    const token =
      window.localStorage.getItem('atlas_geosfer_cf_admin_token_v1') ||
      window.sessionStorage.getItem('atlas_geosfer_cf_admin_token_v1') ||
      '';
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function loginStudent(payload: {
  nisn: string;
  pin: string;
  turnstileToken?: string;
}): Promise<{ ok: true; profile: StudentAccountProfile } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/student/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      profile?: StudentAccountProfile;
      error?: string;
    };
    if (!res.ok || !data.profile) {
      return { ok: false, error: data.error || 'NISN atau PIN tidak sesuai.' };
    }
    if (import.meta.env.DEV && data.token) {
      try {
        window.localStorage.setItem(STUDENT_TOKEN_KEY, data.token);
      } catch {
        // ignore
      }
    }
    saveCachedProfile(data.profile);
    return { ok: true, profile: data.profile };
  } catch {
    return { ok: false, error: 'Tidak dapat terhubung ke server.' };
  }
}

export async function logoutStudent(): Promise<void> {
  try {
    await fetchWithTimeout(
      `${API_BASE}/api/student/logout`,
      {
        method: 'POST',
        credentials: 'include',
      },
      8000
    );
  } catch {
    // ignore network errors on logout
  }
  clearStudentSession();
}

export async function fetchStudentMe(): Promise<{
  profile: StudentAccountProfile;
  quizHistory: StudentQuizHistoryItem[];
  examHistory: StudentExamHistoryItem[];
  activityHistory: StudentActivityRow[];
} | null> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/student/me`, {
      credentials: 'include',
      headers: studentAuthHeaders(),
    });
    if (res.status === 401 || res.status === 404) {
      handleStudentUnauthorized();
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as {
      profile?: StudentAccountProfile;
      quizHistory?: StudentQuizHistoryItem[];
      examHistory?: StudentExamHistoryItem[];
      activityHistory?: StudentActivityRow[];
    } | null;
    if (!data?.profile) return null;
    saveCachedProfile(data.profile);
    return {
      profile: data.profile,
      quizHistory: data.quizHistory ?? [],
      examHistory: data.examHistory ?? [],
      activityHistory: data.activityHistory ?? [],
    };
  } catch {
    return null;
  }
}

export async function updateStudentPin(payload: {
  currentPin: string;
  newPin: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/student/profile`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...studentAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (res.status === 401 && data.error?.toLowerCase().includes('sesi')) {
      handleStudentUnauthorized();
    }
    if (!res.ok) return { ok: false, error: data.error || 'Gagal mengganti PIN.' };
    const cached = getCachedStudentProfile();
    if (cached) saveCachedProfile({ ...cached, mustChangePin: false });
    return { ok: true };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function updateStudentAvatar(
  photoDataUrl: string | null
): Promise<{ ok: true; photoDataUrl: string | null } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/student/avatar`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...studentAuthHeaders(),
      },
      body: JSON.stringify({ photoDataUrl }),
    });
    if (res.status === 401) {
      handleStudentUnauthorized();
      return { ok: false, error: 'Sesi siswa berakhir. Silakan login kembali.' };
    }
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      photoDataUrl?: string | null;
      error?: string;
    };
    if (!res.ok) return { ok: false, error: data.error || 'Gagal menyimpan foto profil.' };
    const cached = getCachedStudentProfile();
    if (cached) saveCachedProfile({ ...cached, photoDataUrl: data.photoDataUrl ?? null });
    return { ok: true, photoDataUrl: data.photoDataUrl ?? null };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function reportStudentActivity(payload: {
  subjectId: SubjectId;
  activityType: 'video' | 'material';
  itemId: string;
  itemTitle: string;
  progressPct: number;
  watchedSeconds?: number;
  durationSeconds?: number;
  readSections?: number;
  totalSections?: number;
}): Promise<void> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/student/activity`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...studentAuthHeaders(),
        },
        body: JSON.stringify(payload),
      },
      10000
    );
    if (res.status === 401) {
      handleStudentUnauthorized();
    }
  } catch {
    // non-blocking telemetry
  }
}

export async function fetchPortalOverview(): Promise<{
  progress: LearningProgressItem[];
  officialEvents: CalendarEventItem[];
  personalEvents: CalendarEventItem[];
}> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/portal/overview`, {
      credentials: 'include',
      headers: studentAuthHeaders(),
    });
    if (!res.ok) {
      return { progress: [], officialEvents: [], personalEvents: [] };
    }
    const data = (await res.json().catch(() => ({}))) as {
      progress?: LearningProgressItem[];
      officialEvents?: CalendarEventItem[];
      personalEvents?: CalendarEventItem[];
    };
    return {
      progress: data.progress ?? [],
      officialEvents: data.officialEvents ?? [],
      personalEvents: data.personalEvents ?? [],
    };
  } catch {
    return { progress: [], officialEvents: [], personalEvents: [] };
  }
}

export async function createStudentCalendarEvent(payload: {
  subjectId: 'all' | SubjectId;
  title: string;
  category: CalendarCategory;
  eventDate: string;
  eventTime?: string;
  description?: string;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/student/calendar`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...studentAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      handleStudentUnauthorized();
      return { ok: false, error: 'Sesi siswa berakhir. Silakan login kembali.' };
    }
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !data.id) return { ok: false, error: data.error || 'Gagal menyimpan catatan.' };
    return { ok: true, id: data.id };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function deleteStudentCalendarEvent(id: string): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/student/calendar/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: studentAuthHeaders(),
    });
    if (res.status === 401) {
      handleStudentUnauthorized();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

// ── ADMIN API ────────────────────────────────────────────────────────────────
export async function adminUpdateProgress(payload: {
  id: string;
  status: ProgressStatus;
  progressPct: number;
  currentNote: string;
}): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/progress`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminCreateCalendarEvent(payload: {
  subjectId: 'all' | SubjectId;
  title: string;
  category: CalendarCategory;
  eventDate: string;
  eventTime?: string;
  description?: string;
}): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/calendar`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return { ok: false, error: 'Sesi Guru berakhir. Silakan login kembali.' };
    }
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !data.id) return { ok: false, error: data.error || 'Gagal menambah jadwal.' };
    return { ok: true, id: data.id };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function adminDeleteCalendarEvent(id: string): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/calendar/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: getAdminAuthHeader(),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminListStudents(): Promise<AdminStudentAccountRow[]> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/students`, {
      credentials: 'include',
      headers: getAdminAuthHeader(),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return [];
    }
    if (!res.ok) return [];
    const data = (await res.json().catch(() => ({}))) as { students?: AdminStudentAccountRow[] };
    return data.students ?? [];
  } catch {
    return [];
  }
}

export async function adminBulkCreateStudents(payload: {
  students: Array<{ nisn: string; fullName: string; className: string; pin?: string }>;
  resetExistingPin?: boolean;
}): Promise<
  | {
      ok: true;
      createdCount: number;
      updatedCount: number;
      skippedCount: number;
      credentials: BulkStudentCredential[];
    }
  | { ok: false; error: string }
> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/admin/students/bulk`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeader(),
        },
        body: JSON.stringify(payload),
      },
      30000
    );
    if (res.status === 401) {
      handleAdminUnauthorized();
      return { ok: false, error: 'Sesi Guru berakhir. Silakan login kembali.' };
    }
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      createdCount?: number;
      updatedCount?: number;
      skippedCount?: number;
      credentials?: BulkStudentCredential[];
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || 'Gagal mengimpor akun siswa.' };
    }
    return {
      ok: true,
      createdCount: data.createdCount ?? 0,
      updatedCount: data.updatedCount ?? 0,
      skippedCount: data.skippedCount ?? 0,
      credentials: data.credentials ?? [],
    };
  } catch {
    return { ok: false, error: 'Gagal terhubung ke server.' };
  }
}

export async function adminResetStudentPin(
  nisn: string,
  newPin?: string,
  random = false
): Promise<{ ok: boolean; generatedPin?: string; error?: string }> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/admin/students/${encodeURIComponent(nisn)}/reset-pin`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeader(),
        },
        body: JSON.stringify({ newPin, random }),
      }
    );
    if (res.status === 401) {
      handleAdminUnauthorized();
      return { ok: false, error: 'Sesi Guru berakhir. Silakan login kembali.' };
    }
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      generatedPin?: string;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || 'Gagal mereset PIN siswa.' };
    }
    return { ok: true, generatedPin: data.generatedPin };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function adminDeleteStudent(nisn: string): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/students/${encodeURIComponent(nisn)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: getAdminAuthHeader(),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return false;
    }
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminGetStudentActivity(): Promise<AdminActivitySnapshot | null> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/activity`, {
      credentials: 'include',
      headers: getAdminAuthHeader(),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return null;
    }
    if (!res.ok) return null;
    return (await res.json().catch(() => null)) as AdminActivitySnapshot | null;
  } catch {
    return null;
  }
}

export async function adminGetMonitoring(): Promise<AdminMonitoringSnapshot | null> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/monitoring`, {
      credentials: 'include',
      headers: getAdminAuthHeader(),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return null;
    }
    if (!res.ok) return null;
    return (await res.json().catch(() => null)) as AdminMonitoringSnapshot | null;
  } catch {
    return null;
  }
}

export async function adminDownloadBackup(): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}/api/admin/backup`,
      {
        credentials: 'include',
        headers: getAdminAuthHeader(),
      },
      30000
    );
    if (res.status === 401) {
      handleAdminUnauthorized();
      return false;
    }
    if (!res.ok) return false;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `antrogeopkn10-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}

export async function adminRotateAllAssignmentTokens(): Promise<
  Array<{ id: string; accessToken: string }> | null
> {
  try {
    const res = await fetchWithTimeout(`${API_BASE}/api/admin/assignments/rotate-all-tokens`, {
      method: 'POST',
      credentials: 'include',
      headers: getAdminAuthHeader(),
    });
    if (res.status === 401) {
      handleAdminUnauthorized();
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json().catch(() => ({}))) as {
      tokens?: Array<{ id: string; accessToken: string }>;
    };
    return data.tokens ?? [];
  } catch {
    return null;
  }
}

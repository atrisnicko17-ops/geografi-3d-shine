import type {
  AdminStudentAccountRow,
  CalendarCategory,
  CalendarEventItem,
  LearningProgressItem,
  ProgressStatus,
  StudentAccountProfile,
  StudentExamHistoryItem,
  StudentQuizHistoryItem,
  SubjectId,
} from '../types/portal';

const API_BASE =
  (import.meta.env.VITE_CLOUDFLARE_API_URL as string | undefined)?.replace(/\/$/, '') ||
  'https://geosfer-quiz-api.shinehighschool.workers.dev';

const STUDENT_TOKEN_KEY = 'antrogeopkn10_student_token';
const STUDENT_PROFILE_KEY = 'antrogeopkn10_student_profile';

export interface BulkStudentCredential {
  nisn: string;
  fullName: string;
  className: string;
  pin: string | null;
  status: 'created' | 'updated';
}

export function getStudentToken(): string | null {
  try {
    return window.localStorage.getItem(STUDENT_TOKEN_KEY);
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

function saveStudentSession(token: string, profile: StudentAccountProfile): void {
  try {
    window.localStorage.setItem(STUDENT_TOKEN_KEY, token);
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

function getAdminAuthHeader(): Record<string, string> {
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
}): Promise<{ ok: true; profile: StudentAccountProfile } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/student/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      token?: string;
      profile?: StudentAccountProfile;
      error?: string;
    };
    if (!res.ok || !data.token || !data.profile) {
      return { ok: false, error: data.error || 'NISN atau PIN tidak sesuai.' };
    }
    saveStudentSession(data.token, data.profile);
    return { ok: true, profile: data.profile };
  } catch {
    return { ok: false, error: 'Gagal terhubung ke server.' };
  }
}

export async function fetchStudentMe(): Promise<{
  profile: StudentAccountProfile;
  quizHistory: StudentQuizHistoryItem[];
  examHistory: StudentExamHistoryItem[];
} | null> {
  const token = getStudentToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/api/student/me`, {
      headers: { 'X-Student-Token': token },
    });
    if (res.status === 401 || res.status === 404) {
      clearStudentSession();
      return null;
    }
    if (!res.ok) return null;
    const data = (await res.json()) as {
      profile: StudentAccountProfile;
      quizHistory: StudentQuizHistoryItem[];
      examHistory: StudentExamHistoryItem[];
    };
    saveStudentSession(token, data.profile);
    return data;
  } catch {
    return null;
  }
}

export async function updateStudentPin(payload: {
  currentPin: string;
  newPin: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const token = getStudentToken();
  if (!token) return { ok: false, error: 'Sesi siswa berakhir.' };
  try {
    const res = await fetch(`${API_BASE}/api/student/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Student-Token': token,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) return { ok: false, error: data.error || 'Gagal mengganti PIN.' };
    return { ok: true };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function fetchPortalOverview(): Promise<{
  progress: LearningProgressItem[];
  officialEvents: CalendarEventItem[];
  personalEvents: CalendarEventItem[];
}> {
  const token = getStudentToken();
  try {
    const res = await fetch(`${API_BASE}/api/portal/overview`, {
      headers: token ? { 'X-Student-Token': token } : undefined,
    });
    if (!res.ok) {
      return { progress: [], officialEvents: [], personalEvents: [] };
    }
    const data = (await res.json()) as {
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
  const token = getStudentToken();
  if (!token) return { ok: false, error: 'Silakan masuk sebagai siswa terlebih dahulu.' };
  try {
    const res = await fetch(`${API_BASE}/api/student/calendar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Student-Token': token,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !data.id) return { ok: false, error: data.error || 'Gagal menyimpan catatan.' };
    return { ok: true, id: data.id };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function deleteStudentCalendarEvent(id: string): Promise<boolean> {
  const token = getStudentToken();
  if (!token) return false;
  try {
    const res = await fetch(`${API_BASE}/api/student/calendar/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'X-Student-Token': token },
    });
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
    const res = await fetch(`${API_BASE}/api/admin/progress`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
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
    const res = await fetch(`${API_BASE}/api/admin/calendar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !data.id) return { ok: false, error: data.error || 'Gagal menambah jadwal resmi.' };
    return { ok: true, id: data.id };
  } catch {
    return { ok: false, error: 'Koneksi bermasalah.' };
  }
}

export async function adminDeleteCalendarEvent(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/calendar/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getAdminAuthHeader(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminListStudents(): Promise<AdminStudentAccountRow[]> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/students`, {
      headers: getAdminAuthHeader(),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { students?: AdminStudentAccountRow[] };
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
    const res = await fetch(`${API_BASE}/api/admin/students/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAdminAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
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
    const res = await fetch(
      `${API_BASE}/api/admin/students/${encodeURIComponent(nisn)}/reset-pin`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAdminAuthHeader(),
        },
        body: JSON.stringify({ newPin, random }),
      }
    );
    const data = (await res.json()) as { ok?: boolean; generatedPin?: string; error?: string };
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
    const res = await fetch(`${API_BASE}/api/admin/students/${encodeURIComponent(nisn)}`, {
      method: 'DELETE',
      headers: getAdminAuthHeader(),
    });
    return res.ok;
  } catch {
    return false;
  }
}

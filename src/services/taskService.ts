import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { SphereId, TaskAssignmentMeta, TaskQuestionItem } from '../types/geosfer';

export type TaskSphereCategory = Exclude<SphereId, 'overview'> | 'evaluasi';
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
  answers: StudentAnswerMap;
  questions?: TaskQuestionItem[];
}

export interface SubmissionReceipt {
  ok: true;
  submissionId: string;
  autoScore: number;
  maxObjectiveScore: number;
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
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function formatTaskServiceError(error: unknown, fallbackMessage: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return translateTechnicalError(error.message.trim(), fallbackMessage);
  }
  if (isRecord(error) && typeof error.message === 'string' && error.message.trim().length > 0) {
    const code = typeof error.code === 'string' ? error.code : '';
    if (code === 'P0001') {
      return error.message.trim();
    }
    return translateTechnicalError(error.message.trim(), fallbackMessage);
  }
  return fallbackMessage;
}

function translateTechnicalError(rawMessage: string, fallbackMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau kata sandi Guru tidak sesuai. Silakan periksa kembali.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email akun Guru belum terverifikasi di sistem autentikasi.';
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Terlalu banyak percobaan dalam waktu singkat. Tunggu sebentar lalu coba lagi.';
  }
  if (lower.includes('jwt expired') || lower.includes('refresh_token_not_found')) {
    return 'Sesi login Guru telah berakhir. Silakan masuk kembali.';
  }
  if (lower.includes('permission denied') || lower.includes('row-level security')) {
    return 'Akses ditolak oleh kebijakan keamanan server. Pastikan Anda telah masuk sebagai Guru/Admin.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return 'Tidak dapat terhubung ke server Observatorium. Periksa koneksi internet Anda.';
  }
  if (
    rawMessage.includes('Guru') ||
    rawMessage.includes('NISN') ||
    rawMessage.includes('Nama') ||
    rawMessage.includes('Kelas') ||
    rawMessage.includes('Tugas') ||
    rawMessage.includes('Soal') ||
    rawMessage.includes('Skor') ||
    rawMessage.includes('Akun')
  ) {
    return rawMessage;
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
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    sphere: parseSphereCategory(row.sphere),
    title: String(row.title ?? 'Misi Eksplorasi Geosfer'),
    subtitle: String(row.subtitle ?? ''),
    estimatedMinutes: Number(row.estimated_minutes ?? 30),
    totalPoints: Number(row.total_points ?? 100),
    isOpen: Boolean(row.is_open),
    teacherNote: typeof row.teacher_note === 'string' ? row.teacher_note : null,
    openedAt: typeof row.opened_at === 'string' ? row.opened_at : null,
    dueAt: typeof row.due_at === 'string' ? row.due_at : null,
  };
}

function mapRowToQuestionItem(row: Record<string, unknown>): TaskQuestionItem {
  const qType = row.question_type === 'short_analysis' ? 'short_analysis' : 'multiple_choice';
  const rawOptions = row.options;
  const parsedOptions = Array.isArray(rawOptions)
    ? rawOptions.map((item) => String(item))
    : undefined;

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

/**
 * Mengambil status terkini Portal Tugas Global beserta daftar seluruh paket tugas Kelas 10.
 */
export async function fetchPortalStatus(): Promise<PortalStatusSnapshot> {
  const [settingsResult, assignmentsResult] = await Promise.all([
    supabase
      .from('portal_settings')
      .select('key, bool_value, note, updated_at')
      .eq('key', 'global_portal_open')
      .maybeSingle(),
    supabase
      .from('assignments')
      .select(
        'id, slug, sphere, title, subtitle, estimated_minutes, total_points, is_open, teacher_note, opened_at, due_at, order_num, updated_at'
      )
      .order('order_num', { ascending: true }),
  ]);

  if (settingsResult.error) {
    throw new Error(
      formatTaskServiceError(
        settingsResult.error,
        'Gagal memuat status gerbang portal tugas dari server.'
      )
    );
  }

  if (assignmentsResult.error) {
    throw new Error(
      formatTaskServiceError(
        assignmentsResult.error,
        'Gagal memuat daftar paket misi dan tugas Kelas 10.'
      )
    );
  }

  const settingRow = isRecord(settingsResult.data) ? settingsResult.data : null;
  const assignmentRows = Array.isArray(assignmentsResult.data) ? assignmentsResult.data : [];

  return {
    globalPortalOpen: settingRow ? Boolean(settingRow.bool_value) : false,
    portalNote: settingRow && typeof settingRow.note === 'string' ? settingRow.note : null,
    updatedAt:
      settingRow && typeof settingRow.updated_at === 'string' ? settingRow.updated_at : null,
    assignments: assignmentRows.filter(isRecord).map(mapRowToAssignmentMeta),
  };
}

/**
 * Mengambil butir soal untuk satu tugas tertentu.
 * Dilindungi RLS Zero-Leakage di Supabase: anon hanya memperoleh baris jika
 * global_portal_open = true DAN assignments.is_open = true.
 */
export async function fetchAssignmentQuestions(assignmentId: string): Promise<TaskQuestionItem[]> {
  const cleanId = assignmentId.trim();
  if (!isValidUuid(cleanId)) {
    return [];
  }

  const { data, error } = await supabase
    .from('assignment_questions')
    .select('id, assignment_id, order_num, question_type, prompt, context_data, options, points')
    .eq('assignment_id', cleanId)
    .order('order_num', { ascending: true });

  if (error) {
    throw new Error(
      formatTaskServiceError(
        error,
        'Tidak dapat memuat butir soal. Pastikan Guru telah membuka akses tugas ini.'
      )
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return data.filter(isRecord).map(mapRowToQuestionItem);
}

/**
 * Validasi batas klien & pengiriman jawaban siswa melalui RPC `submit_student_assignment`.
 */
export async function submitStudentAssignment(
  payload: StudentSubmissionPayload
): Promise<SubmissionReceipt> {
  const cleanAssignmentId = payload.assignmentId.trim();
  const cleanName = payload.studentName.trim().replace(/\s+/g, ' ');
  const cleanClass = payload.studentClass.trim().replace(/\s+/g, ' ');
  const cleanNisn = payload.studentNisn.trim();

  if (!isValidUuid(cleanAssignmentId)) {
    throw new Error('Identitas paket tugas tidak valid atau belum disinkronkan.');
  }
  if (!SAFE_NAME_REGEX.test(cleanName)) {
    throw new Error(
      'Nama lengkap wajib diisi (2–80 karakter) dan tidak boleh mengandung tag HTML.'
    );
  }
  if (!SAFE_CLASS_REGEX.test(cleanClass)) {
    throw new Error('Kelas wajib diisi dengan benar (contoh: X-1, X-2, atau X Fase E).');
  }
  if (!NISN_REGEX.test(cleanNisn)) {
    throw new Error('NISN wajib berupa 4 hingga 15 digit angka tanpa spasi atau huruf.');
  }

  if (payload.questions && payload.questions.length > 0) {
    for (const question of payload.questions) {
      const answer = payload.answers[question.id];
      if (question.questionType === 'multiple_choice') {
        const optionCount = question.options?.length ?? 4;
        if (
          typeof answer !== 'number' ||
          !Number.isInteger(answer) ||
          answer < 0 ||
          answer >= optionCount
        ) {
          throw new Error(
            `Soal nomor ${question.orderNum} (Pilihan Ganda) belum dipilih jawabannya.`
          );
        }
      } else {
        const essayText = typeof answer === 'string' ? answer.trim() : '';
        if (essayText.length < 12) {
          throw new Error(
            `Jawaban analisis pada soal nomor ${question.orderNum} terlalu singkat (minimal 12 karakter penjelasan ilmiah).`
          );
        }
        if (essayText.length > 4000) {
          throw new Error(
            `Jawaban analisis pada soal nomor ${question.orderNum} melebihi batas maksimum 4.000 karakter.`
          );
        }
      }
    }
  } else if (Object.keys(payload.answers).length === 0) {
    throw new Error('Silakan isi jawaban soal terlebih dahulu sebelum mengirim.');
  }

  const sanitizedAnswers: StudentAnswerMap = {};
  for (const [questionId, rawValue] of Object.entries(payload.answers)) {
    if (!isValidUuid(questionId)) {
      continue;
    }
    if (typeof rawValue === 'number' && Number.isInteger(rawValue)) {
      sanitizedAnswers[questionId] = rawValue;
    } else if (typeof rawValue === 'string') {
      sanitizedAnswers[questionId] = rawValue.trim().slice(0, 4000);
    }
  }

  const { data, error } = await supabase.rpc('submit_student_assignment', {
    p_assignment_id: cleanAssignmentId,
    p_student_name: cleanName,
    p_student_class: cleanClass,
    p_student_nisn: cleanNisn,
    p_answers: sanitizedAnswers,
  });

  if (error) {
    throw new Error(
      formatTaskServiceError(
        error,
        'Gagal mengirim jawaban tugas. Pastikan akses tugas masih dibuka oleh Guru.'
      )
    );
  }

  const resultRecord = isRecord(data) ? data : {};
  const submissionId =
    typeof resultRecord.submission_id === 'string'
      ? resultRecord.submission_id
      : crypto.randomUUID();
  const autoScore = Number(resultRecord.auto_score ?? 0);
  const maxObjectiveScore = Number(resultRecord.max_objective_score ?? 0);

  return {
    ok: true,
    submissionId,
    autoScore,
    maxObjectiveScore,
    submittedAt: new Date().toISOString(),
    studentName: cleanName,
    studentClass: cleanClass,
    studentNisn: cleanNisn,
    assignmentTitle: payload.assignmentTitle ?? 'Misi Geosfer Kelas 10',
  };
}

/**
 * Multiplexed Realtime Channel (`geosfer-portal-sync`)
 * Membagi satu koneksi WebSocket untuk seluruh komponen aktif agar hemat kuota Free-Tier
 * dan langsung membuka tampilan tugas siswa tanpa reload halaman saat Guru menekan "Buka Tugas".
 */
const portalSyncListeners = new Set<() => void>();
let sharedPortalChannel: RealtimeChannel | null = null;

function ensurePortalChannelStarted(): void {
  if (sharedPortalChannel !== null) {
    return;
  }

  sharedPortalChannel = supabase
    .channel('geosfer-portal-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'portal_settings' },
      () => {
        portalSyncListeners.forEach((listener) => listener());
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'assignments' },
      () => {
        portalSyncListeners.forEach((listener) => listener());
      }
    )
    .subscribe();
}

export function subscribeToPortalRealtime(onPortalChanged: () => void): () => void {
  portalSyncListeners.add(onPortalChanged);
  ensurePortalChannelStarted();

  return () => {
    portalSyncListeners.delete(onPortalChanged);
    if (portalSyncListeners.size === 0 && sharedPortalChannel !== null) {
      const channelToClose = sharedPortalChannel;
      sharedPortalChannel = null;
      void supabase.removeChannel(channelToClose);
    }
  };
}

/**
 * Memeriksa apakah sesi pengguna saat ini adalah Admin terverifikasi di `public.admin_users`.
 */
export async function checkIsCurrentAdmin(): Promise<boolean> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session?.user) {
    return false;
  }

  const { data: rpcIsAdmin, error: rpcError } = await supabase.rpc('is_admin');
  if (!rpcError && typeof rpcIsAdmin === 'boolean') {
    return rpcIsAdmin;
  }

  const { data: adminRow, error: tableError } = await supabase
    .from('admin_users')
    .select('id')
    .eq('id', sessionData.session.user.id)
    .maybeSingle();

  if (tableError || !adminRow) {
    return false;
  }

  return true;
}

export async function getCurrentAdminSession(): Promise<AdminSessionInfo> {
  const { data: sessionData, error } = await supabase.auth.getSession();
  if (error || !sessionData.session?.user) {
    return { isAdmin: false, userId: null, email: null };
  }

  const isAdmin = await checkIsCurrentAdmin();
  if (!isAdmin) {
    return { isAdmin: false, userId: null, email: null };
  }

  return {
    isAdmin: true,
    userId: sessionData.session.user.id,
    email: sessionData.session.user.email ?? null,
  };
}

/**
 * Autentikasi Guru/Admin Geografi dengan pemeriksaan ketat keanggotaan `public.admin_users`.
 */
export async function signInAdmin(email: string, password: string): Promise<AdminSessionInfo> {
  const cleanEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Format alamat email Guru tidak valid.');
  }
  if (password.length < 6) {
    throw new Error('Kata sandi wajib diisi minimal 6 karakter.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error || !data.user) {
    throw new Error(
      formatTaskServiceError(error, 'Gagal masuk ke Panel Guru. Periksa email dan kata sandi Anda.')
    );
  }

  const isAdmin = await checkIsCurrentAdmin();
  if (!isAdmin) {
    await supabase.auth.signOut();
    throw new Error('Akun ini tidak terdaftar sebagai Guru/Admin resmi Observatorium Geosfer.');
  }

  return {
    isAdmin: true,
    userId: data.user.id,
    email: data.user.email ?? cleanEmail,
  };
}

export async function signOutAdmin(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(formatTaskServiceError(error, 'Gagal mengakhiri sesi Guru.'));
  }
}

/**
 * Watcher sesi autentikasi waktu nyata sesuai standar OWASP:
 * otomatis me-reset UI Admin ke layar login apabila sesi berakhir atau token kedaluwarsa.
 */
export function watchAdminAuthState(
  onSessionChanged: (sessionInfo: AdminSessionInfo) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || !session?.user) {
      onSessionChanged({ isAdmin: false, userId: null, email: null });
      return;
    }

    void checkIsCurrentAdmin().then((isAdmin) => {
      if (!isAdmin) {
        onSessionChanged({ isAdmin: false, userId: null, email: null });
        return;
      }
      onSessionChanged({
        isAdmin: true,
        userId: session.user.id,
        email: session.user.email ?? null,
      });
    });
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

/**
 * Sakelar Utama (Master Gate) Guru untuk membuka atau mengunci akses seluruh Portal Tugas.
 */
export async function adminToggleGlobalPortal(
  isOpen: boolean,
  note?: string | null
): Promise<boolean> {
  const cleanNote = typeof note === 'string' ? note.trim().slice(0, 500) : null;
  const { data, error } = await supabase.rpc('admin_toggle_global_portal', {
    p_is_open: isOpen,
    p_note: cleanNote && cleanNote.length > 0 ? cleanNote : null,
  });

  if (error) {
    throw new Error(
      formatTaskServiceError(error, 'Gagal memperbarui Sakelar Utama Portal Tugas.')
    );
  }

  if (isRecord(data) && typeof data.global_portal_open === 'boolean') {
    return data.global_portal_open;
  }
  return isOpen;
}

/**
 * Membuka/mengunci satu paket tugas spesifik sekaligus menyimpan catatan/instruksi Guru.
 */
export async function adminToggleAssignment(
  assignmentId: string,
  isOpen: boolean,
  teacherNote?: string | null
): Promise<boolean> {
  const cleanId = assignmentId.trim();
  if (!isValidUuid(cleanId)) {
    throw new Error('ID paket tugas tidak valid.');
  }

  const cleanNote = typeof teacherNote === 'string' ? teacherNote.trim().slice(0, 1000) : null;
  const { data, error } = await supabase.rpc('admin_toggle_assignment', {
    p_assignment_id: cleanId,
    p_is_open: isOpen,
    p_teacher_note: cleanNote && cleanNote.length > 0 ? cleanNote : null,
  });

  if (error) {
    throw new Error(
      formatTaskServiceError(error, 'Gagal memperbarui status akses paket tugas.')
    );
  }

  if (isRecord(data) && typeof data.is_open === 'boolean') {
    return data.is_open;
  }
  return isOpen;
}

/**
 * Mengambil daftar pengumpulan jawaban siswa (hanya dapat diakses oleh Admin).
 */
export async function fetchStudentSubmissions(
  assignmentId?: string
): Promise<StudentSubmissionRecord[]> {
  let query = supabase
    .from('student_submissions')
    .select(
      'id, assignment_id, student_name, student_class, student_nisn, answers, auto_score, max_objective_score, teacher_score, teacher_feedback, status, submitted_at'
    )
    .order('submitted_at', { ascending: false });

  if (assignmentId && isValidUuid(assignmentId)) {
    query = query.eq('assignment_id', assignmentId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(
      formatTaskServiceError(error, 'Gagal memuat daftar pengumpulan tugas siswa.')
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return data.filter(isRecord).map(mapRowToSubmissionRecord);
}

/**
 * Menyimpan nilai akhir & umpan balik Guru pada jawaban siswa, lalu mencatat ke `audit_logs`.
 */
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

  const roundedScore = Math.round(input.teacherScore);
  const cleanFeedback = input.teacherFeedback.trim().slice(0, 2000);

  const { error: updateError } = await supabase
    .from('student_submissions')
    .update({
      teacher_score: roundedScore,
      teacher_feedback: cleanFeedback.length > 0 ? cleanFeedback : null,
      status: 'dinilai',
    })
    .eq('id', cleanSubmissionId);

  if (updateError) {
    throw new Error(
      formatTaskServiceError(updateError, 'Gagal menyimpan nilai dan umpan balik siswa.')
    );
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const actorId = sessionData.session?.user?.id ?? null;

  await supabase.from('audit_logs').insert({
    actor_id: actorId,
    action: 'grade_submission',
    target_id: cleanSubmissionId,
    metadata: {
      assignment_id: input.assignmentId,
      student_name: input.studentName.slice(0, 80),
      teacher_score: roundedScore,
      has_feedback: cleanFeedback.length > 0,
    },
  });
}

/**
 * Mengambil riwayat log audit keamanan untuk dipantau Guru/Admin.
 */
export async function fetchAuditLogs(limit = 60): Promise<AuditLogRecord[]> {
  const safeLimit = Math.min(Math.max(1, limit), 200);
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, actor_id, action, target_id, metadata, created_at')
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (error) {
    throw new Error(
      formatTaskServiceError(error, 'Gagal memuat riwayat log audit keamanan.')
    );
  }

  if (!Array.isArray(data)) {
    return [];
  }

  return data.filter(isRecord).map(mapRowToAuditLog);
}

/**
 * Sanitasi sel CSV untuk mencegah CSV Formula Injection (OWASP).
 * Setiap nilai string yang diawali `=`, `+`, `-`, `@`, `\t`, atau `\r`
 * wajib diawali tanda petik tunggal `'` sebelum di-escape tanda kutip ganda.
 */
export function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return '""';
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value === 'boolean') {
    return value ? '"Ya"' : '"Tidak"';
  }

  let text = String(value);
  if (CSV_FORMULA_PREFIX_REGEX.test(text)) {
    text = `'${text}`;
  }

  const escaped = text.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Membentuk konten CSV rekap nilai siswa yang aman dari Formula Injection.
 */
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

/**
 * Mengunduh berkas `.csv` rekap nilai siswa langsung di peramban Guru.
 */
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

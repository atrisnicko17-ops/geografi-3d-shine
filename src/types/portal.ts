export type SubjectId = 'geografi' | 'antropologi' | 'pkn';

export type ProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export type CalendarCategory = 'blok_tes' | 'tugas' | 'ujian' | 'agenda';

export interface LearningProgressItem {
  id: string;
  subject_id: SubjectId;
  chapter_code: string;
  chapter_title: string;
  status: ProgressStatus;
  progress_pct: number;
  current_note: string;
  sort_order: number;
  updated_at: string;
}

export interface CalendarEventItem {
  id: string;
  subject_id: 'all' | SubjectId;
  title: string;
  category: CalendarCategory;
  event_date: string; // YYYY-MM-DD
  event_time: string;
  description: string;
  owner_nisn: string | null;
  created_by: string;
  created_at: string;
}

export interface StudentAccountProfile {
  nisn: string;
  fullName: string;
  className: string;
  avatarId: string;
  createdAt?: string;
}

export interface StudentQuizHistoryItem {
  id: string;
  game_id: string;
  game_title: string;
  subject_id: SubjectId;
  sphere: string;
  correct_count: number;
  wrong_count: number;
  total_questions: number;
  score_percent: number;
  elapsed_ms: number;
  created_at: string;
}

export interface StudentExamHistoryItem {
  id: string;
  assignment_id: string;
  assignment_title: string;
  subject_id: SubjectId;
  sphere: string;
  auto_score: number;
  max_objective_score: number;
  teacher_score: number | null;
  teacher_feedback: string | null;
  status: 'terkirim' | 'dinilai';
  submitted_at: string;
}

export interface AdminStudentAccountRow {
  nisn: string;
  full_name: string;
  class_name: string;
  avatar_id: string;
  created_at: string;
  updated_at: string;
}

export interface SubjectMetaInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  chaptersLabel: string;
  accent: string;
  softBg: string;
  border: string;
  tagline: string;
}

export const SUBJECT_META: Record<SubjectId, SubjectMetaInfo> = {
  geografi: {
    id: 'geografi',
    name: 'Geografi X',
    shortName: 'Geografi',
    chaptersLabel: 'Bab 4, 5 & 6',
    accent: '#C84B31',
    softBg: '#FDF1EE',
    border: '#F0CFC7',
    tagline: 'Dinamika Litosfer, Atmosfer, dan Hidrosfer dengan observasi 3D interaktif.',
  },
  antropologi: {
    id: 'antropologi',
    name: 'Antropologi X',
    shortName: 'Antropologi',
    chaptersLabel: 'Bab 2 & Bab 3',
    accent: '#9A6B16',
    softBg: '#FBF5E8',
    border: '#E9D6AC',
    tagline: 'Penggolongan sosial (diferensiasi horizontal) dan strata sosial (stratifikasi vertikal) di Indonesia.',
  },
  pkn: {
    id: 'pkn',
    name: 'Pendidikan Pancasila X',
    shortName: 'PKN',
    chaptersLabel: 'Bab 3 & Bab 4',
    accent: '#B91C1C',
    softBg: '#FCEEEE',
    border: '#ECC6C6',
    tagline: 'Bhinneka Tunggal Ika, gotong royong Nusantara, NKRI, hak-kewajiban, dan bela negara.',
  },
};

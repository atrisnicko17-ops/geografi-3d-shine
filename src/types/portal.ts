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
  mustChangePin?: boolean;
  photoDataUrl?: string | null;
  createdAt?: string;
}

export interface StudentActivityRow {
  id: string;
  student_nisn?: string;
  subject_id: SubjectId;
  activity_type: 'video' | 'material';
  item_id: string;
  item_title: string;
  progress_pct: number;
  watched_seconds: number;
  duration_seconds: number;
  read_sections: number;
  total_sections: number;
  last_seen_at: string;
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
  must_change_pin?: number;
  photo_data_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubjectMetaInfo {
  id: SubjectId;
  name: string;
  shortName: string;
  chaptersLabel: string;
  accent: string;
  ink: string;
  softBg: string;
  border: string;
  tagline: string;
}

/**
 * Distinct, WCAG AA-verified identity colors for instant visual recognition
 * across navigation, headers, videos, quizzes, materials, and Block Tests.
 */
export const SUBJECT_META: Record<SubjectId, SubjectMetaInfo> = {
  geografi: {
    id: 'geografi',
    name: 'Geografi X',
    shortName: 'Geografi',
    chaptersLabel: 'Bab 4, 5 & 6',
    accent: '#0F766E',
    ink: '#115E59',
    softBg: '#F0FDFA',
    border: '#99F6E4',
    tagline: 'Litosfer, Atmosfer, dan Hidrosfer',
  },
  antropologi: {
    id: 'antropologi',
    name: 'Antropologi X',
    shortName: 'Antropologi',
    chaptersLabel: 'Bab 2 & Bab 3',
    accent: '#B45309',
    ink: '#92400E',
    softBg: '#FFFBEB',
    border: '#FDE68A',
    tagline: 'Diferensiasi dan Stratifikasi Sosial',
  },
  pkn: {
    id: 'pkn',
    name: 'Pendidikan Pancasila X',
    shortName: 'PKN',
    chaptersLabel: 'Bab 3 & Bab 4',
    accent: '#BE123C',
    ink: '#9F1239',
    softBg: '#FFF1F2',
    border: '#FECDD3',
    tagline: 'Bhinneka Tunggal Ika, NKRI, dan Bela Negara',
  },
};

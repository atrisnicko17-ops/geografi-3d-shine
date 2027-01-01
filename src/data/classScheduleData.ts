import type { SubjectId } from '../types/portal';

export const CLASS_X_NAME = 'X-X';

export interface ClassTimetableSlot {
  id: string;
  day: 'Senin' | 'Rabu' | 'Jumat';
  subjectId: SubjectId;
  subjectLabel: string;
  periodsLabel: string;
  timeRangeWit: string;
  totalJp: number;
  totalMinutes: number;
  periodDetails: Array<{ label: string; time: string; isRecess?: boolean }>;
  note?: string;
}

/**
 * Sumber: d:\Shine\H-X.xlsx (Sheet 1 "Time" & Sheet 2 "jADWAL", baris H-X).
 * Disaring khusus hanya 3 mata pelajaran portal ini: Geografi, PKN, dan Antropologi.
 */
export const CLASS_X_TIMETABLE: ClassTimetableSlot[] = [
  {
    id: 'geo-senin',
    day: 'Senin',
    subjectId: 'geografi',
    subjectLabel: 'Geografi',
    periodsLabel: 'Jam ke-7 & 8',
    timeRangeWit: '11.45 – 12.45 WIT',
    totalJp: 2,
    totalMinutes: 60,
    periodDetails: [
      { label: 'Jam 7', time: '11.45 – 12.15' },
      { label: 'Jam 8', time: '12.15 – 12.45' },
    ],
  },
  {
    id: 'pkn-rabu',
    day: 'Rabu',
    subjectId: 'pkn',
    subjectLabel: 'Pendidikan Pancasila',
    periodsLabel: 'Jam ke-6, 7 & 8',
    timeRangeWit: '11.15 – 12.45 WIT',
    totalJp: 3,
    totalMinutes: 90,
    periodDetails: [
      { label: 'Jam 6', time: '11.15 – 11.45' },
      { label: 'Jam 7', time: '11.45 – 12.15' },
      { label: 'Jam 8', time: '12.15 – 12.45' },
    ],
  },
  {
    id: 'antro-jumat',
    day: 'Jumat',
    subjectId: 'antropologi',
    subjectLabel: 'Antropologi',
    periodsLabel: 'Jam ke-5 & 6',
    timeRangeWit: '10.25 – 11.45 WIT',
    totalJp: 2,
    totalMinutes: 60,
    periodDetails: [
      { label: 'Jam 5', time: '10.25 – 10.55' },
      { label: 'Istirahat', time: '10.55 – 11.15', isRecess: true },
      { label: 'Jam 6', time: '11.15 – 11.45' },
    ],
    note: 'Diselingi istirahat kedua (10.55–11.15).',
  },
];

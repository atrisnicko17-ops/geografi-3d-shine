import type { SubjectId } from '../types/portal';

export type TeachingChapterKey =
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'ant-bab2'
  | 'ant-bab3'
  | 'pkn-bab3'
  | 'pkn-bab4';

export interface TeachingFileItem {
  id: string;
  subjectId: SubjectId;
  chapterKey: TeachingChapterKey;
  chapterLabel: string;
  title: string;
  format: 'PDF' | 'PPTX';
  sizeLabel: string;
  countLabel: string;
  url: string;
  isExternal?: boolean;
  slideCount?: number;
  slideFolder?: string;
}

const PPTX_BASE =
  'https://github.com/atrisnicko17-ops/geografi-3d-shine/releases/download/materi-ajar-v1';

export const TEACHING_FILES: TeachingFileItem[] = [
  // ── GEOGRAFI H-X (Bab 4–6) ─────────────────────────────────────────────────
  {
    id: 'geo-b4-pdf',
    subjectId: 'geografi',
    chapterKey: 'litosfer',
    chapterLabel: 'Bab 4',
    title: 'Materi Ajar Bab 4 — Litosfer',
    format: 'PDF',
    sizeLabel: '1,1 MB',
    countLabel: '10 hlm',
    url: '/assets/materi/geografi-bab4-litosfer.pdf',
  },
  {
    id: 'geo-b4-ppt',
    subjectId: 'geografi',
    chapterKey: 'litosfer',
    chapterLabel: 'Bab 4',
    title: 'Slide Presentasi Bab 4 — Litosfer',
    format: 'PPTX',
    sizeLabel: '66,1 MB',
    countLabel: '27 slide',
    url: `${PPTX_BASE}/geografi-bab4-litosfer.pptx`,
    isExternal: true,
    slideCount: 27,
    slideFolder: '/assets/slides/litosfer',
  },
  {
    id: 'geo-b5-pdf',
    subjectId: 'geografi',
    chapterKey: 'atmosfer',
    chapterLabel: 'Bab 5',
    title: 'Materi Ajar Bab 5 — Atmosfer',
    format: 'PDF',
    sizeLabel: '1,1 MB',
    countLabel: '7 hlm',
    url: '/assets/materi/geografi-bab5-atmosfer.pdf',
  },
  {
    id: 'geo-b5-ppt',
    subjectId: 'geografi',
    chapterKey: 'atmosfer',
    chapterLabel: 'Bab 5',
    title: 'Slide Presentasi Bab 5 — Atmosfer',
    format: 'PPTX',
    sizeLabel: '30,6 MB',
    countLabel: '24 slide',
    url: `${PPTX_BASE}/geografi-bab5-atmosfer.pptx`,
    isExternal: true,
    slideCount: 24,
    slideFolder: '/assets/slides/atmosfer',
  },
  {
    id: 'geo-b6-pdf',
    subjectId: 'geografi',
    chapterKey: 'hidrosfer',
    chapterLabel: 'Bab 6',
    title: 'Materi Ajar Bab 6 — Hidrosfer',
    format: 'PDF',
    sizeLabel: '1,6 MB',
    countLabel: '9 hlm',
    url: '/assets/materi/geografi-bab6-hidrosfer.pdf',
  },
  {
    id: 'geo-b6-ppt',
    subjectId: 'geografi',
    chapterKey: 'hidrosfer',
    chapterLabel: 'Bab 6',
    title: 'Slide Presentasi Bab 6 — Hidrosfer',
    format: 'PPTX',
    sizeLabel: '33,7 MB',
    countLabel: '24 slide',
    url: `${PPTX_BASE}/geografi-bab6-hidrosfer.pptx`,
    isExternal: true,
    slideCount: 24,
    slideFolder: '/assets/slides/hidrosfer',
  },

  // ── ANTROPOLOGI H-X (Bab 2–3) ──────────────────────────────────────────────
  {
    id: 'ant-b2-pdf',
    subjectId: 'antropologi',
    chapterKey: 'ant-bab2',
    chapterLabel: 'Bab 2',
    title: 'Materi Ajar Bab 2 — Diferensiasi Sosial',
    format: 'PDF',
    sizeLabel: '0,8 MB',
    countLabel: '10 hlm',
    url: '/assets/materi/antropologi-bab2-materi-ajar.pdf',
  },
  {
    id: 'ant-b2-ppt',
    subjectId: 'antropologi',
    chapterKey: 'ant-bab2',
    chapterLabel: 'Bab 2',
    title: 'Slide Presentasi Bab 2 — Diferensiasi Sosial',
    format: 'PPTX',
    sizeLabel: '15,8 MB',
    countLabel: '13 slide',
    url: `${PPTX_BASE}/antropologi-bab2-ppt.pptx`,
    isExternal: true,
    slideCount: 13,
    slideFolder: '/assets/slides/ant-bab2',
  },
  {
    id: 'ant-b3-pdf',
    subjectId: 'antropologi',
    chapterKey: 'ant-bab3',
    chapterLabel: 'Bab 3',
    title: 'Materi Ajar Bab 3 — Stratifikasi Sosial',
    format: 'PDF',
    sizeLabel: '0,3 MB',
    countLabel: '11 hlm',
    url: '/assets/materi/antropologi-bab3-materi-ajar.pdf',
  },
  {
    id: 'ant-b3-ppt',
    subjectId: 'antropologi',
    chapterKey: 'ant-bab3',
    chapterLabel: 'Bab 3',
    title: 'Slide Presentasi Bab 3 — Stratifikasi Sosial',
    format: 'PPTX',
    sizeLabel: '16,5 MB',
    countLabel: '12 slide',
    url: `${PPTX_BASE}/antropologi-bab3-ppt.pptx`,
    isExternal: true,
    slideCount: 12,
    slideFolder: '/assets/slides/ant-bab3',
  },

  // ── PENDIDIKAN PANCASILA (PKN) H-X (Bab 3–4) ───────────────────────────────
  {
    id: 'pkn-b3-pdf',
    subjectId: 'pkn',
    chapterKey: 'pkn-bab3',
    chapterLabel: 'Bab 3',
    title: 'Materi Ajar Bab 3 — Bhinneka Tunggal Ika',
    format: 'PDF',
    sizeLabel: '1,2 MB',
    countLabel: '14 hlm',
    url: '/assets/materi/pkn-bab3-bhinneka-tunggal-ika.pdf',
  },
  {
    id: 'pkn-b3-ppt',
    subjectId: 'pkn',
    chapterKey: 'pkn-bab3',
    chapterLabel: 'Bab 3',
    title: 'Slide Presentasi Bab 3 — Bhinneka Tunggal Ika',
    format: 'PPTX',
    sizeLabel: '24,7 MB',
    countLabel: '15 slide',
    url: `${PPTX_BASE}/pkn-bab3-ppt.pptx`,
    isExternal: true,
    slideCount: 15,
    slideFolder: '/assets/slides/pkn-bab3',
  },
  {
    id: 'pkn-b4-pdf',
    subjectId: 'pkn',
    chapterKey: 'pkn-bab4',
    chapterLabel: 'Bab 4',
    title: 'Materi Ajar Bab 4 — NKRI & Bela Negara',
    format: 'PDF',
    sizeLabel: '1,2 MB',
    countLabel: '14 hlm',
    url: '/assets/materi/pkn-bab4-nkri-bela-negara.pdf',
  },
  {
    id: 'pkn-b4-ppt',
    subjectId: 'pkn',
    chapterKey: 'pkn-bab4',
    chapterLabel: 'Bab 4',
    title: 'Slide Presentasi Bab 4 — NKRI & Bela Negara',
    format: 'PPTX',
    sizeLabel: '16,3 MB',
    countLabel: '12 slide',
    url: `${PPTX_BASE}/pkn-bab4-ppt.pptx`,
    isExternal: true,
    slideCount: 12,
    slideFolder: '/assets/slides/pkn-bab4',
  },
];

export function getTeachingFilesByChapter(chapterKey: TeachingChapterKey): TeachingFileItem[] {
  return TEACHING_FILES.filter((f) => f.chapterKey === chapterKey);
}

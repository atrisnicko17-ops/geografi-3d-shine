export type SphereId = 'overview' | 'litosfer' | 'atmosfer' | 'hidrosfer';

export interface RealPhotoCallout {
  id: string;
  /** Percentage X (0 - 100) locked relative to the image container so it moves with the image */
  xPercent: number;
  /** Percentage Y (0 - 100) locked relative to the image container so it moves with the image */
  yPercent: number;
  label: string;
  detail: string;
}

export interface RealVisualEvidence {
  imageUrl: string;
  fallbackGradient?: string;
  caption: string;
  credit: string;
  observationGuide: string;
  /** Callouts anchored in percentage coordinates directly inside the image wrapper */
  callouts: RealPhotoCallout[];
}

export interface PhysicalMetric {
  label: string;
  value: string;
  note?: string;
}

export interface GeosferSubLayer {
  id: string;
  sphere: Exclude<SphereId, 'overview'>;
  name: string;
  subtitle: string;
  rangeLabel: string;
  accentColor: string;
  /** 3D World Coordinates [x, y, z] where the spatial pin is anchored on the 3D model */
  anchor3D: [number, number, number];
  /** Suggested camera position [x, y, z] when focusing on this layer */
  cameraFocus3D: [number, number, number];
  /** Camera lookAt target [x, y, z] */
  cameraTarget3D: [number, number, number];
  summary: string;
  theoryDetail: string[];
  realWorldAppearance: string;
  indonesiaContext: string;
  metrics: PhysicalMetric[];
  keyProcesses: string[];
  realVisual: RealVisualEvidence;
}

export interface DeepTopicCard {
  id: string;
  title: string;
  badge: string;
  summary: string;
  bullets: string[];
  indonesiaExample: string;
  realImageUrl?: string;
  realImageCaption?: string;
  imageCallouts?: RealPhotoCallout[];
}

export interface GlossaryItem {
  term: string;
  definition: string;
}

export interface QuickCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SphereCurriculumModule {
  id: Exclude<SphereId, 'overview'>;
  babLabel: string;
  title: string;
  heroTagline: string;
  accentHex: string;
  learningObjectives: string[];
  layers: GeosferSubLayer[];
  deepTopics: DeepTopicCard[];
  glossary: GlossaryItem[];
  quickChecks: QuickCheckQuestion[];
}

export interface TaskAssignmentMeta {
  id: string;
  slug: string;
  sphere:
    | Exclude<SphereId, 'overview'>
    | 'evaluasi'
    | 'ant-bab2'
    | 'ant-bab3'
    | 'pkn-bab3'
    | 'pkn-bab4';
  subjectId?: 'geografi' | 'antropologi' | 'pkn';
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  totalPoints: number;
  isOpen: boolean;
  teacherNote: string | null;
  openedAt: string | null;
  dueAt: string | null;
  requiresToken?: boolean;
  accessToken?: string | null;
}

export interface TaskQuestionItem {
  id: string;
  assignmentId: string;
  orderNum: number;
  questionType: 'multiple_choice' | 'true_false' | 'matching' | 'short_analysis' | 'essay';
  prompt: string;
  contextData?: string;
  options?: string[];
  matchingLefts?: string[];
  matchingRights?: string[];
  points: number;
}

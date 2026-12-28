import type { SphereCurriculumModule, SphereId } from '../types/geosfer';
import { LITOSFER_MODULE } from './litosferData';
import { ATMOSFER_MODULE } from './atmosferData';
import { HIDROSFER_MODULE } from './hidrosferData';

export { LITOSFER_MODULE } from './litosferData';
export { ATMOSFER_MODULE } from './atmosferData';
export { HIDROSFER_MODULE } from './hidrosferData';
export {
  EARTH_HISTORY_TIMELINE,
  SCIENTIFIC_FACTS,
  type EarthEraMilestone,
  type ScientificFactItem,
} from './historyAndFactsData';
export {
  EXTERNAL_REFERENCES,
  REFERENCE_CATEGORIES,
  type ExternalReferenceItem,
} from './referencesData';
export {
  INDONESIAN_AGENCIES,
  INDONESIAN_REGULATIONS,
  type AgencySphere,
  type GovernmentAgencyItem,
  type GovernmentRegulationItem,
} from './institutionsData';
export {
  ASSIGNMENTS_SEED,
  type AssignmentQuestionSeed,
  type AssignmentSeedItem,
} from './assignmentsSeed';

export const SPHERE_MODULES: Record<Exclude<SphereId, 'overview'>, SphereCurriculumModule> = {
  litosfer: LITOSFER_MODULE,
  atmosfer: ATMOSFER_MODULE,
  hidrosfer: HIDROSFER_MODULE,
};

export const ALL_SPHERE_MODULES: SphereCurriculumModule[] = [
  LITOSFER_MODULE,
  ATMOSFER_MODULE,
  HIDROSFER_MODULE,
];

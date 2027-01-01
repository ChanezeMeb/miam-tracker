// Point d'entrée du paquet partagé : tout ce que le front et l'API peuvent importer
export { activityFactors, activityLevels, type ActivityLevel } from './nutrition/activityLevels.js';
export { computeAge } from './nutrition/computeAge.js';
export { isMinor } from './nutrition/isMinor.js';
export { computeBmi } from './nutrition/computeBmi.js';
export { computeBmr, type Sex } from './nutrition/computeBmr.js';
export {
  computeTargets,
  HEALTHY_MAX_BMI,
  maxLossRate,
  UNDERWEIGHT_BMI,
  type GoalType,
  type Targets,
  type TargetsInput,
} from './nutrition/computeTargets.js';
export { acceptInvitationSchema, type AcceptInvitationInput } from './schemas/acceptInvitation.js';
export { healthResponseSchema, type HealthResponse } from './schemas/healthResponse.js';
export { birthDateSchema } from './schemas/birthDate.js';
export { profileInputSchema, type ProfileInput } from './schemas/profileInput.js';
export {
  weightDateSchema,
  weightEntryInputSchema,
  type WeightEntryInput,
} from './schemas/weightEntryInput.js';

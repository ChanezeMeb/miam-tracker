// Point d'entrée du paquet partagé : tout ce que le front et l'API peuvent importer
export {
  foodLogInputSchema,
  foodLogUpdateSchema,
  type FoodLogInput,
  type FoodLogUpdate,
} from './foodLog/foodLogInput.js';
export {
  scaleMacros,
  sumMacros,
  type Macros,
  type MacrosTotal,
  type MacroTotal,
} from './foodLog/macros.js';
export { meals, type Meal } from './foodLog/meals.js';
export { barcodeSchema, productChoiceSchema, type ProductChoice } from './foods/barcodeSchema.js';
export { foodInputSchema, type FoodInput } from './foods/foodInput.js';
export { foodSearchSchema, MIN_SEARCH_LENGTH } from './foods/foodSearchSchema.js';
export { hasUnusualValues } from './foods/hasUnusualValues.js';
export { nutritionSchema, type Nutrition } from './foods/nutritionSchema.js';
export {
  measurementInputSchema,
  measures,
  type Measure,
  type MeasurementInput,
} from './measurements/measurementInput.js';
export { measureTrend, type MeasureTrend } from './measurements/measureTrend.js';
export { activityFactors, activityLevels, type ActivityLevel } from './nutrition/activityLevels.js';
export { computeAge } from './nutrition/computeAge.js';
export { computeBmi } from './nutrition/computeBmi.js';
export { computeBmr, type Sex } from './nutrition/computeBmr.js';
export {
  computeTargets,
  HEALTHY_MAX_BMI,
  isGoalReached,
  maxLossRate,
  UNDERWEIGHT_BMI,
  type GoalType,
  type Targets,
  type TargetsInput,
} from './nutrition/computeTargets.js';
export { isMinor } from './nutrition/isMinor.js';
export { roundWeightKg } from './nutrition/roundWeightKg.js';
export { acceptInvitationSchema, type AcceptInvitationInput } from './schemas/acceptInvitation.js';
export { birthDateSchema } from './schemas/birthDate.js';
export { healthResponseSchema, type HealthResponse } from './schemas/healthResponse.js';
export { profileInputSchema, type ProfileInput } from './schemas/profileInput.js';
export { pseudoSchema } from './schemas/pseudo.js';
export {
  weightDateSchema,
  weightEntryInputSchema,
  type WeightEntryInput,
} from './schemas/weightEntryInput.js';

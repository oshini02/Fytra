const mongoose = require('mongoose');

const GOALS = ['weight_loss', 'weight_gain', 'muscle_gain', 'maintenance'];
const GENDERS = ['male', 'female', 'other'];
const ACTIVITY = ['sedentary', 'light', 'moderate', 'very_active', 'athlete'];

const FitnessGoalsSchema = new mongoose.Schema(
  {
    primary: { type: String, enum: GOALS, default: null },
    targetWeightKg: { type: Number, min: 1, default: null },
    timelineDays: { type: Number, min: 1, default: null },
  },
  { _id: false }
);

FitnessGoalsSchema.path('primary').validate(function (v) {
  const hasAny =
    this.primary != null ||
    this.targetWeightKg != null ||
    this.timelineDays != null;
  if (!hasAny) return true;        
  return v != null;     
}, 'goals.primary is required when setting goals');

const ProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },

    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    age: { type: Number, min: 1, max: 120, default: null },
    gender: { type: String, enum: GENDERS, default: null },
    heightCm: { type: Number, min: 50, max: 300, default: null },
    weightKg: { type: Number, min: 10, max: 500, default: null },
    activityLevel: { type: String, enum: ACTIVITY, default: null },

    goals: { type: FitnessGoalsSchema, default: {} },

    selectedMealPlanId: { type: mongoose.Schema.Types.ObjectId, ref: 'MealPlan', default: null },
    selectedMealPlanDate: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Profile', ProfileSchema);

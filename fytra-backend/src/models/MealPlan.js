const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const NutritionSchema = new Schema(
  {
    calories: { type: Number, required: true, min: 0 },
    protein:  { type: Number, required: true, min: 0 },
    carbs:    { type: Number, required: true, min: 0 },
    fats:     { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const DaySchema = new Schema(
  {
    dayNumber: { type: Number, required: true },
    breakfast: { type: Types.ObjectId, ref: 'Meal', required: true },
    lunch:     { type: Types.ObjectId, ref: 'Meal', required: true },
    dinner:    { type: Types.ObjectId, ref: 'Meal', required: true },
    snacks:    [{ type: Types.ObjectId, ref: 'Meal', required: true }],
  },
  { _id: false }
);

const MealPlanSchema = new Schema(
  {
    name:        { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true, trim: true },
    image:       { type: String, trim: true },

    bmiCategory: { type: String, enum: ['UNDERWEIGHT', 'NORMAL', 'OVERWEIGHT', 'OBESE'], required: true },
    goal:        { type: String, enum: ['maintenance','weight_loss','weight_gain','muscle_gain'], required: true },
    variant:     { type: Number, default: 1 },

    duration:    { type: Number, required: true, min: 1 },

    days:        { type: [DaySchema], required: true },

    meals:       [{ type: Types.ObjectId, ref: 'Meal', required: true }],

    totalNutrition: { type: NutritionSchema, required: true },
    price:       { type: Number, required: true, min: 0 },

    createdBy:   { type: Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MealPlan', MealPlanSchema);

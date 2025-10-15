// User structure
export const defaultUser = {
  id: '',
  name: '',
  email: '',
  avatar: '',
  personalInfo: {
    age: 0,
    height: 0,
    weight: 0,
    gender: 'other',
    activityLevel: 'sedentary'
  },
  healthInfo: {
    allergies: [],
    medicalConditions: [],
    dietaryRestrictions: []
  },
  fitnessGoals: {
    goalType: 'maintenance',
    targetWeight: 0,
    timeline: 0
  }
};

// Nutrition Info
export const defaultNutritionInfo = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
  fiber: 0,
  sugar: 0
};

// Meal structure
export const defaultMeal = {
  id: '',
  name: '',
  description: '',
  image: '',
  nutrition: { ...defaultNutritionInfo },
  ingredients: [],
  cookingTime: 0,
  difficulty: 'easy',
  recipe: ''
};

// Meal Plan structure
export const defaultMealPlan = {
  id: '',
  name: '',
  description: '',
  image: '',
  goal: '',
  duration: 0,
  meals: {
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: []
  },
  totalNutrition: { ...defaultNutritionInfo },
  price: 0
};

// Personalized Meal Plan
export const defaultPersonalizedMealPlan = {
  id: '',
  userId: '',
  date: '',
  meals: {
    breakfast: { ...defaultMeal },
    lunch: { ...defaultMeal },
    dinner: { ...defaultMeal },
    snacks: []
  },
  totalNutrition: { ...defaultNutritionInfo },
  extraFoods: []
};

// Dietitian profile
export const defaultDietitian = {
  id: '',
  name: '',
  photo: '',
  specialization: [],
  experience: 0,
  rating: 0,
  price: 0,
  availability: [], // [{ date: '', times: [] }]
  bio: ''
};

// Booking Slot
export const defaultBookingSlot = {
  id: '',
  dietitianId: '',
  date: '',
  time: '',
  type: 'video',
  price: 0
};

// Booking
export const defaultBooking = {
  id: '',
  userId: '',
  dietitianId: '',
  slot: { ...defaultBookingSlot },
  status: 'pending',
  paymentStatus: 'pending',
  notes: ''
};

// Cart Item
export const defaultCartItem = {
  id: '',
  type: 'meal_plan',
  item: null,
  quantity: 1,
  price: 0
};

// Cart
export const defaultCart = {
  items: [],
  total: 0,
  tax: 0,
  grandTotal: 0
};

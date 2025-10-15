const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const MealPlan = require('../models/MealPlan');
const Profile = require('../models/Profile');
const BMI = require('../models/BMI');

const MEAL_SELECT = 'name nutrition image description cookingTime difficulty';
const populateDays = (q) =>
  q.populate({ path: 'days.breakfast', select: MEAL_SELECT })
   .populate({ path: 'days.lunch',     select: MEAL_SELECT })
   .populate({ path: 'days.dinner',    select: MEAL_SELECT })
   .populate({ path: 'days.snacks',    select: MEAL_SELECT })
   .populate({ path: 'meals',          select: MEAL_SELECT });


router.get('/personalized', auth, async (req, res) => {
  try {
    const userId = req.user?.userId;      
    const force = String(req.query.force || 'false') === 'true';
    if (!userId) {
      return res.status(400).json({ success: false, message: 'userId missing from auth' });
    }

    // Profile required
    const profile = await Profile.findOne({ userId }).lean();
    if (!profile) {
      return res.status(400).json({
        success: false,
        code: 'PROFILE_REQUIRED',
        message: 'Please add your Profile & Goals to generate a meal plan.'
      });
    }

    // Primary goal required
    const goal = profile?.goals?.primary;
    if (!goal) {
      return res.status(400).json({
        success: false,
        code: 'GOAL_REQUIRED',
        message: 'Please set a primary goal in your profile.'
      });
    }

    // If not forced and a plan is already selected for today, return it
    if (!force && profile?.selectedMealPlanId && profile?.selectedMealPlanDate) {
      const selectedDate = new Date(profile.selectedMealPlanDate).toISOString().slice(0, 10);
      const today = new Date().toISOString().slice(0, 10);
      if (selectedDate === today) {
        let qSel = MealPlan.findById(profile.selectedMealPlanId);
        qSel = populateDays(qSel);
        const savedPlan = await qSel.exec();
        if (savedPlan) {
          return res.json({ success: true, data: savedPlan, meta: { source: 'stored' } });
        }
      }
    }

    // BMI is optional
    const latestBmi = await BMI.findOne({ userId }).sort({ createdAt: -1 }).lean();
    let bmiCategory = null;
    if (latestBmi?.bmiFeedback) {
      const bf = String(latestBmi.bmiFeedback).toLowerCase();
      if (bf.includes('under')) bmiCategory = 'underweight';
      else if (bf.includes('normal')) bmiCategory = 'normal';
      else if (bf.includes('over')) bmiCategory = 'overweight';
      else if (bf.includes('obes')) bmiCategory = 'obese';
    }

    let finder = MealPlan.find({ goal, ...(bmiCategory ? { bmiCategory } : {}) })
      .sort({ createdAt: -1 })
      .limit(10);
    finder = populateDays(finder);
    let plans = await finder.exec();

    if (!plans.length) {
      let q2 = MealPlan.find({ goal }).sort({ createdAt: -1 }).limit(10);
      q2 = populateDays(q2);
      plans = await q2.exec();
    }

    if (!plans.length) {
      let q3 = MealPlan.find({}).sort({ createdAt: -1 }).limit(10);
      q3 = populateDays(q3);
      plans = await q3.exec();
    }

    if (!plans.length) {
      return res.json({ success: true, data: null, message: 'No meal plans available', meta: { source: 'none' } });
    }

    // Pick and persist for today
    const pick = plans[Math.floor(Math.random() * plans.length)];
    await Profile.findOneAndUpdate(
      { userId },
      { selectedMealPlanId: pick._id, selectedMealPlanDate: new Date() },
      { upsert: true }
    );

    return res.json({
      success: true,
      data: pick,
      meta: { source: 'generated', goal, bmiCategory: bmiCategory || null }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch personalized plan' });
  }
});

router.post('/personalized/select', auth, async (req, res) => {
  try {
    const userId = req.user?.userId; 
    const mealPlanId = req.body.mealPlanId;
    if (!userId || !mealPlanId) {
      return res.status(400).json({ success: false, message: 'mealPlanId required' });
    }

    const profile = await Profile.findOne({ userId }).lean();
    if (!profile) {
      return res.status(400).json({
        success: false,
        code: 'PROFILE_REQUIRED',
        message: 'Add your Profile & Goals before selecting a plan.'
      });
    }

    // Ensure plan exists
    let qPlan = MealPlan.findById(mealPlanId);
    qPlan = populateDays(qPlan);
    const plan = await qPlan.exec();
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Meal plan not found' });
    }

    await Profile.findOneAndUpdate(
      { userId },
      { selectedMealPlanId: plan._id, selectedMealPlanDate: new Date() },
      { upsert: true }
    );

    return res.status(200).json({ success: true, data: plan, message: 'Personalized plan updated' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to set personalized plan' });
  }
});

// Create Meal Plan
router.post('/', auth, async (req, res) => {
  try {
    const plan = await MealPlan.create({ ...req.body, createdBy: req.user._id || req.user.sub });
    res.status(201).json({ success: true, data: plan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get all Meal Plans
router.get('/', async (req, res) => {
  try {
    const { goal, search, limit = 20, page = 1 } = req.query;
    const query = {};
    if (goal) query.goal = goal;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let q = MealPlan.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    q = populateDays(q);
    const plans = await q.exec();
    res.json({ success: true, data: plans });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get single Meal Plan
router.get('/:id', async (req, res) => {
  try {
    let q = MealPlan.findById(req.params.id);
    q = populateDays(q);
    const plan = await q.exec();

    if (!plan) return res.status(404).json({ success: false, message: 'Meal plan not found' });
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid ID' });
  }
});

// Update Meal Plan
router.put('/:id', auth, async (req, res) => {
  try {
    const plan = await MealPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plan) return res.status(404).json({ success: false, message: 'Meal plan not found' });
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Delete Meal Plan
router.delete('/:id', auth, async (req, res) => {
  try {
    const plan = await MealPlan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ success: false, message: 'Meal plan not found' });
    res.json({ success: true, message: 'Meal plan deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid ID' });
  }
});

module.exports = router;

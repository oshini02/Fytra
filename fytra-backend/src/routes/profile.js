const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');
const User = require('../models/User'); // to optionally back-fill profile.user

// Map UI -> API values for activity
const activityToServer = (a) => {
  if (a === 'lightly_active') return 'light';
  if (a === 'moderately_active') return 'moderate';
  return a; // sedentary | very_active | athlete
};
const activityFromServer = (a) => {
  if (a === 'light') return 'lightly_active';
  if (a === 'moderate') return 'moderately_active';
  return a || 'sedentary';
};

// GET /api/profile/:userId
// Return sensible defaults instead of 404 for brand-new users
router.get('/:userId', async (req, res) => {
  try {
    const doc = await Profile.findOne({ userId: req.params.userId }).lean();
    if (!doc) {
      return res.json({
        userId: req.params.userId,
        age: null,
        gender: null,
        heightCm: null,
        weightKg: null,
        activityLevel: null,
        goals: { primary: null, targetWeightKg: null, timelineDays: null },
      });
    }
    res.json(doc);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to fetch profile' });
  }
});

// POST /api/profile/:userId  -> upsert full profile
router.post('/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    // optional: backfill profile.user with the User._id
    const userDoc = await User.findOne({ userId }).select('_id');
    const body = { ...req.body, userId };
    if (userDoc) body.user = userDoc._id;

    const updated = await Profile.findOneAndUpdate(
      { userId },
      body,
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to upsert profile' });
  }
});

// PATCH /api/profile/:userId/personal  -> partial update (personal info only)
router.patch('/:userId/personal', async (req, res) => {
  try {
    const { age, gender, heightCm, weightKg, activityLevel } = req.body;
    const update = {};
    if (age !== undefined) update.age = age;
    if (gender !== undefined) update.gender = gender;
    if (heightCm !== undefined) update.heightCm = heightCm;
    if (weightKg !== undefined) update.weightKg = weightKg;
    if (activityLevel !== undefined) update.activityLevel = activityLevel;

    const doc = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      update,
      { new: true, runValidators: true }
    );

    if (!doc) return res.status(404).json({ message: 'Profile not found' });
    res.json(doc);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update personal info' });
  }
});

// PATCH /api/profile/:userId/goals  -> partial update (goals only)
router.patch('/:userId/goals', async (req, res) => {
  try {
    const { primary, targetWeightKg, timelineDays } = req.body;
    const set = {};
    if (primary !== undefined) set['goals.primary'] = primary;
    if (targetWeightKg !== undefined) set['goals.targetWeightKg'] = targetWeightKg;
    if (timelineDays !== undefined) set['goals.timelineDays'] = timelineDays;

    const doc = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      { $set: set },
      { new: true, runValidators: true }
    );

    if (!doc) return res.status(404).json({ message: 'Profile not found' });
    res.json(doc);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update goals' });
  }
});

module.exports = router;

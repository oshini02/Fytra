const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const Meal = require('../models/Meal');

// Create Meal 
router.post('/', auth, async (req, res) => {
  try {
    const meal = await Meal.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: meal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Get Meals 
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    const meals = await Meal.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: meals });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Get single meal
router.get('/:id', async (req, res) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ success: false, message: 'Meal not found' });
    res.json({ success: true, data: meal });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid ID' });
  }
});

// Update meal
router.put('/:id', auth, async (req, res) => {
  try {
    const meal = await Meal.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!meal) return res.status(404).json({ success: false, message: 'Meal not found' });
    res.json({ success: true, data: meal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// Delete meal
router.delete('/:id', auth, async (req, res) => {
  try {
    const meal = await Meal.findByIdAndDelete(req.params.id);
    if (!meal) return res.status(404).json({ success: false, message: 'Meal not found' });
    res.json({ success: true, message: 'Meal deleted' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid ID' });
  }
});

module.exports = router;



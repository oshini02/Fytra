const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const Dietitian = require('../models/Dietitian');

router.post('/', auth, async (req, res) => {
  try {
    const dietitian = await Dietitian.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, data: dietitian });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { specialization, search, minRating, maxPrice } = req.query;
    const query = { isActive: true };
    
    if (specialization) {
      query.specialization = { $in: [specialization] };
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }
    
    if (maxPrice) {
      query.price = { $lte: parseFloat(maxPrice) };
    }
    
    const dietitians = await Dietitian.find(query).sort({ rating: -1, experience: -1 });
    res.json({ success: true, data: dietitians });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const dietitian = await Dietitian.findById(req.params.id);
    if (!dietitian) {
      return res.status(404).json({ success: false, message: 'Dietitian not found' });
    }
    res.json({ success: true, data: dietitian });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid ID' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const dietitian = await Dietitian.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dietitian) {
      return res.status(404).json({ success: false, message: 'Dietitian not found' });
    }
    res.json({ success: true, data: dietitian });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const dietitian = await Dietitian.findByIdAndUpdate(
      req.params.id, 
      { isActive: false }, 
      { new: true }
    );
    if (!dietitian) {
      return res.status(404).json({ success: false, message: 'Dietitian not found' });
    }
    res.json({ success: true, message: 'Dietitian deactivated successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid ID' });
  }
});

router.get('/:id/availability/:date', async (req, res) => {
  try {
    const { id, date } = req.params;
    const dietitian = await Dietitian.findById(id);
    
    if (!dietitian) {
      return res.status(404).json({ success: false, message: 'Dietitian not found' });
    }
    
    const targetDate = new Date(date);
    const availability = dietitian.availability.find(avail => 
      avail.date.toDateString() === targetDate.toDateString()
    );
    
    if (!availability) {
      return res.json({ success: true, data: { times: [] } });
    }
    
    res.json({ success: true, data: { times: availability.times } });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid date or ID' });
  }
});

module.exports = router;
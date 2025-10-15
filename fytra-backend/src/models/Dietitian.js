const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  date: { type: Date, required: true },
  times: [{ type: String, required: true }] 
}, { _id: false });

const dietitianSchema = new mongoose.Schema({
  externalId: { type: String, unique: true, required: true },
  name: { type: String, required: true, trim: true },
  photo: { type: String, trim: true },
  specialization: [{ type: String, required: true }],
  experience: { type: Number, required: true, min: 0 },
  rating: { type: Number, required: true, min: 0, max: 5 },
  price: { type: Number, required: true, min: 0 },
  bio: { type: String, required: true, trim: true },
  availability: [availabilitySchema],
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Dietitian', dietitianSchema);

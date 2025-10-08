const mongoose = require('mongoose');

const MedicineSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  usage: { type: String, default: '' },
  side_effects: { type: String, default: '' },
  dosage_recommendation: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Medicine', MedicineSchema);

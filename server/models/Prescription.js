const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
  doctor_id: { type: String, required: true },
  patient_id: { type: String, required: true },
  prescription: {
    medicines: [{
      id: String,
      name: String,
      dosage: String,
      duration: String
    }],
    notes: { type: String, default: '' }
  },
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);

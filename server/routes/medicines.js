const express = require('express');
const router = express.Router();
const db = require('../db');
const mongoose = require('mongoose');
let Medicine = null;
try {
  Medicine = require('../models/Medicine');
} catch (e) {
  // no mongoose model available
}

// Get all medicines
router.get('/', async (req, res) => {
  if (Medicine && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const medicines = await Medicine.find().sort({ name: 1 });
      return res.json(medicines);
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }
  
  // fallback: sqlite
  db.all('SELECT * FROM medicines', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a new medicine
router.post('/', async (req, res) => {
  const { name, usage, side_effects, dosage_recommendation } = req.body;
  if (!name) return res.status(400).json({ error: 'Medicine name is required' });

  if (Medicine && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const medicine = new Medicine({ name, usage, side_effects, dosage_recommendation });
      await medicine.save();
      return res.json(medicine);
    } catch (e) {
      if (e.code === 11000) return res.status(400).json({ error: 'Medicine already exists' });
      return res.status(500).json({ error: e.message });
    }
  }

  // fallback: sqlite
  const { v4: uuidv4 } = require('uuid');
  const id = uuidv4();
  db.run(
    'INSERT INTO medicines (id,name,usage,side_effects,dosage_recommendation) VALUES (?,?,?,?,?)',
    [id, name, usage || '', side_effects || '', dosage_recommendation || ''],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, name, usage, side_effects, dosage_recommendation });
    }
  );
});

// Delete a medicine
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (Medicine && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      await Medicine.findByIdAndDelete(id);
      return res.json({ ok: true });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  // fallback: sqlite
  db.run('DELETE FROM medicines WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true });
  });
});

module.exports = router;

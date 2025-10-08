const express = require('express');
const router = express.Router();
const db = require('../db');
const mongoose = require('mongoose');
const qr = require('qrcode');
const { encrypt, decrypt } = require('../utils/crypto');

let Prescription = null;
try {
  Prescription = require('../models/Prescription');
} catch (e) {
  // no mongoose model available
}

const ENC_KEY = process.env.ENC_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'.slice(0,64);

router.post('/', async (req, res) => {
  // expected: doctor_id, patient_id, prescription (json)
  const { doctor_id, patient_id, prescription } = req.body;
  if (!doctor_id || !patient_id || !prescription) return res.status(400).json({ error: 'missing fields' });

  if (Prescription && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const presc = new Prescription({ doctor_id, patient_id, prescription });
      await presc.save();
      const qrUrl = await qr.toDataURL(presc._id.toString());
      return res.json({ id: presc._id, qr: qrUrl });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  // fallback: sqlite
  const { v4: uuidv4 } = require('uuid');
  const id = uuidv4();
  const payload = JSON.stringify(prescription);
  const encrypted = encrypt(payload, ENC_KEY);
  const created_at = new Date().toISOString();
  db.run('INSERT INTO prescriptions (id,doctor_id,patient_id,data,created_at) VALUES (?,?,?,?,?)', [id, doctor_id, patient_id, encrypted, created_at], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    qr.toDataURL(id, (err, url) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id, qr: url });
    });
  });
});

router.get('/:id', async (req, res) => {
  const id = req.params.id;

  if (Prescription && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const presc = await Prescription.findById(id);
      if (!presc) return res.status(404).json({ error: 'not found' });
      return res.json({
        id: presc._id,
        doctor_id: presc.doctor_id,
        patient_id: presc.patient_id,
        prescription: presc.prescription,
        createdAt: presc.createdAt,
        verified: presc.verified || false
      });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  // fallback: sqlite
  db.get('SELECT * FROM prescriptions WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'not found' });
    try {
      const data = decrypt(row.data, ENC_KEY);
      res.json({ id: row.id, doctor_id: row.doctor_id, patient_id: row.patient_id, prescription: JSON.parse(data), created_at: row.created_at, verified: !!row.verified });
    } catch (e) {
      res.status(500).json({ error: 'decryption failed' });
    }
  });
});

// pharmacy verifies and marks dispensed
router.post('/:id/verify', (req, res) => {
  const id = req.params.id;
  db.get('SELECT * FROM prescriptions WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'not found' });
    if (row.verified) return res.status(400).json({ error: 'already verified' });
    db.run('UPDATE prescriptions SET verified = 1 WHERE id = ?', [id], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    });
  });
});

module.exports = router;

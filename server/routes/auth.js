const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');
let User = null;
try {
  User = require('../models/User');
} catch (e) {
  // no mongoose model available
}

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// Helper: sign token
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '12h' });
}

router.post('/signup', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!email || !password || !role) return res.status(400).json({ error: 'missing fields' });
  const hashed = await bcrypt.hash(password, 10);

  if (User && mongoose.connection && mongoose.connection.readyState === 1) {
    // use MongoDB (Atlas)
    try {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ error: 'email exists' });
      const user = new User({ name: name || '', email, password: hashed, role });
      await user.save();
      const token = signToken({ id: user._id, role: user.role });
      return res.json({ token, id: user._id });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  // fallback: sqlite
  const id = uuidv4();
  db.run(
    'INSERT INTO users (id,name,email,password,role) VALUES (?,?,?,?,?)',
    [id, name || '', email, hashed, role],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      const token = signToken({ id, role });
      res.json({ token, id });
    }
  );
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'missing fields' });

  if (User && mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ error: 'invalid credentials' });
      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(401).json({ error: 'invalid credentials' });
      const token = signToken({ id: user._id, role: user.role });
      return res.json({ token, id: user._id, role: user.role, name: user.name });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }

  // sqlite fallback
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });
    const token = signToken({ id: user.id, role: user.role });
    res.json({ token, id: user.id, role: user.role, name: user.name });
  });
});

module.exports = router;

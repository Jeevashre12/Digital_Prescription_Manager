require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const jwt = require('jsonwebtoken');
const db = require('./db');
const { connectMongo } = require('./mongo');

const authRoutes = require('./routes/auth');
const medRoutes = require('./routes/medicines');
const prescRoutes = require('./routes/prescriptions');

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'missing auth' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid token' });
  }
}

app.use('/auth', authRoutes);
app.use('/medicines', medRoutes);
app.use('/prescriptions', prescRoutes);

app.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

const PORT = process.env.PORT || 4000;

async function start() {
  await connectMongo(process.env.MONGO_URI);
  app.listen(PORT, () => console.log('Server listening on', PORT));
}

start();

const mongoose = require('mongoose');

async function connectMongo(uri) {
  if (!uri) {
    console.warn('MONGO_URI not provided, skipping MongoDB connection');
    return;
  }
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB');
}

module.exports = { connectMongo };

const mongoose = require('mongoose');

// Connect to MongoDB using MONGO_URI from .env
async function connect_db() {
  const mongo_uri = process.env.MONGO_URI;
  if (!mongo_uri) {
    throw new Error('MONGO_URI is not defined in .env file');
  }

  await mongoose.connect(mongo_uri);
  console.log('MongoDB connected successfully');
}

module.exports = connect_db;

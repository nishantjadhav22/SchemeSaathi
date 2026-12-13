const mongoose = require('mongoose');
const { env } = require('./env');

const connectDB = async (uri = env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Please set it in backend/.env.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  return conn;
};

module.exports = connectDB;

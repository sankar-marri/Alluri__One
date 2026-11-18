const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect('mongodb://localhost:27017/alluri_one', {
      serverSelectionTimeoutMS: 2000
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    isConnected = false;
    console.warn(`[Database] MongoDB not reachable (${error.message}). Running in Standalone / In-Memory & LocalStorage Mode.`);
  }
};

module.exports = {
  connectDB,
  isDBConnected: () => isConnected
};

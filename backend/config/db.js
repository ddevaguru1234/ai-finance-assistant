import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/finance_assistant');
    console.log(`\x1b[36m%s\x1b[0m`, `MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\x1b[31m%s\x1b[0m`, `Database connection error: ${error.message}`);
    console.log(`\x1b[33m%s\x1b[0m`, `Tip: Ensure MongoDB is running locally, or configure a valid MONGO_URI in .env`);
    // Do not kill the process to allow running mock modes if MongoDB is temporarily unavailable
  }
};

export default connectDB;

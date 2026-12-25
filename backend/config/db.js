import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in .env');
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
};

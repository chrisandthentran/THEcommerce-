import mongoose from 'mongoose';

// Connects from the environment.
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  mongoose.connection.on('connected', () => console.log('MongoDB connected'));
  mongoose.connection.on('error', (err) =>
    console.error('MongoDB connection error:', err.message)
  );

  await mongoose.connect(uri);
  return mongoose.connection;
};

export default connectDB;

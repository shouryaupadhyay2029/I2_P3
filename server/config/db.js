import mongoose from 'mongoose';

/**
 * Connect to MongoDB Atlas using the URI specified in the MONGO_URI environment variable.
 * Enforces that a valid URI is provided and logs successful connections.
 */
const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  // Strict check: Raise a clear error if the environment variable is missing
  if (!mongoURI || mongoURI.trim() === '') {
    throw new Error('MongoDB URI is not configured.');
  }

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    throw error;
  }
};

export default connectDB;

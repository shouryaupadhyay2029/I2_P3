import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

// 1. Load environment variables
dotenv.config();

// 2. Validate required environment variables
const requiredEnv = ['MONGO_URI', 'JWT_SECRET'];
const missingEnv = requiredEnv.filter((key) => !process.env[key] || process.env[key].trim() === '');

if (missingEnv.length > 0) {
  console.error(`Fatal Config Error: Missing required environment variable(s): ${missingEnv.join(', ')}`);
  if (missingEnv.includes('MONGO_URI')) {
    console.error('MongoDB URI is not configured.');
  }
  process.exit(1);
}

// 3. Connect to MongoDB Atlas & 4. Start Express server
const startServer = async () => {
  try {
    console.log('Connecting to MongoDB Atlas database...');
    await connectDB();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      // 5. Report successful database and server startup
      console.log(`Server successfully started on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
      console.log('Database and server startup: SUCCESS');
    });
  } catch (error) {
    console.error('Fatal Startup Error: Connection or server startup failed.');
    console.error(error.message);
    process.exit(1);
  }
};

startServer();

// Gracefully handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Promise Rejection: ${err.message}`);
});

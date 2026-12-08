import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import policyRoutes from './routes/policyRoutes.js';
import catalogueRoutes from './routes/catalogueRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import guidanceRoutes from './routes/guidanceRoutes.js';
import { seedCatalogueIfNeeded } from './utils/seedCatalogue.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

/**
 * Configure CORS to allow frontend communication with credentials (cookies)
 */
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS policy does not allow access from origin: ${origin}`));
    },
    credentials: true, // Crucial for receiving and setting HttpOnly cookies cross-origin
  })
);

/**
 * Request body and cookie parsers
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/**
 * Root Welcome Route (operates independently of database connectivity)
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the InsureAssist API',
    documentation: '/api/health',
    version: '1.0.0',
  });
});

/**
 * Database connection middleware for API routes.
 * Ensures MongoDB Atlas connection is initiated/reused in both Vercel serverless
 * and local environments without redundant connection overhead.
 */
app.use(async (req, res, next) => {
  if (req.path.startsWith('/api')) {
    try {
      await connectDB();
      if (mongoose.connection.readyState === 1) {
        await seedCatalogueIfNeeded();
      }
    } catch (err) {
      // Allow request to proceed so health endpoint or readiness guard can report status
    }
  }
  next();
});

/**
 * Middleware ensuring database readiness for data-dependent routes.
 * Prevents executing Mongoose queries when disconnected or bufferCommands = false.
 */
const requireDatabaseReady = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database is not connected. Please ensure MongoDB Atlas is reachable and IP is whitelisted.',
    });
  }
  next();
};

/**
 * API Routes
 */
// Health endpoint can always run to report live database connectivity status
app.use('/api/health', healthRoutes);

// Data-dependent routes strictly require an active database connection
app.use('/api/auth', requireDatabaseReady, authRoutes);
app.use('/api/policies', requireDatabaseReady, policyRoutes);
app.use('/api/catalogue', requireDatabaseReady, catalogueRoutes);
app.use('/api/dashboard', requireDatabaseReady, dashboardRoutes);
app.use('/api/guidance', requireDatabaseReady, guidanceRoutes);

/**
 * 404 & Centralized Error Handling Middleware
 */
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

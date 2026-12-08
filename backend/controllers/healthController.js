import { connectDB, getDatabaseStatus, pingDatabase } from '../config/db.js';

/**
 * @desc    Health check endpoint to verify backend status and database connectivity
 * @route   GET /api/health
 * @access  Public
 */
export async function getHealth(req, res) {
  // Ensure connection is established or retrieved from cache
  await connectDB();

  const dbStatus = getDatabaseStatus();
  const isHealthy = dbStatus.status === 'connected' ? await pingDatabase() : false;

  res.status(200).json({
    success: true,
    message: 'InsureAssist backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus.status,
      host: dbStatus.host || 'none',
      databaseName: dbStatus.databaseName || 'none',
      ping: isHealthy ? 'healthy' : 'inactive',
    },
  });
}

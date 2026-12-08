import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables reliably from backend/.env
dotenv.config({ path: path.join(__dirname, '.env') });

import app from './app.js';
import { connectDB } from './config/db.js';
import { seedCatalogueIfNeeded } from './utils/seedCatalogue.js';

const PORT = process.env.PORT || 5000;

let server;

/**
 * Graceful server bootstrap:
 * 1. Awaits MongoDB Atlas connection completion.
 * 2. Seeds verified catalogue schemes once database connection is verified.
 * 3. Starts accepting incoming HTTP requests only after database readiness.
 */
async function startServer() {
  try {
    console.log('🔄 [Startup]: Establishing connection to MongoDB Atlas...');
    const conn = await connectDB();

    if (!conn) {
      console.error(
        '❌ [Startup Error]: Could not establish MongoDB Atlas connection. Please verify MONGODB_URI and IP whitelist in Atlas Network Access.'
      );
      process.exit(1);
    }

    // Seed catalogue schemes if not already present
    try {
      await seedCatalogueIfNeeded();
    } catch (seedErr) {
      console.error(`⚠️ [Startup Warning]: Catalogue seeding error: ${seedErr.message}`);
    }

    // Start local Express server listener ONLY after database connection is established
    server = app.listen(PORT, () => {
      console.log(`
======================================================
🛡️  InsureAssist Backend API is running!
🌐  Server URL:    http://localhost:${PORT}
🩺  Health Check:  http://localhost:${PORT}/api/health
⚡  Environment:   ${process.env.NODE_ENV || 'development'}
======================================================
      `);
    });

    return server;
  } catch (err) {
    console.error(`❌ [Server Fatal Error]: ${err.message}`);
    process.exit(1);
  }
}

// Handle unhandled promise rejections gracefully
process.on('unhandledRejection', (err) => {
  console.error(`❌ [Unhandled Rejection]: ${err.message}`);
});

startServer();

export { app, server, startServer };
export default server;

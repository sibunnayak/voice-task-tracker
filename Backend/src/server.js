import dotenv from 'dotenv';
import app from './app.js';
import { connectDB, sequelize } from './config/db.js';
import logger from './config/logger.js';

dotenv.config();

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    logger.info('Starting server...');
    await connectDB();
    await sequelize.sync({ alter: true });
    logger.info('Database synced with Sequelize (alter: true)');
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server', {
      error: err?.message,
      stack: err?.stack,
    });
    process.exit(1);
  }
};

startServer();

import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import logger from './logger.js';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  logger.error('DATABASE_URL is not set in .env');
  throw new Error('DATABASE_URL is not set in .env');
}

export const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',
  logging: (msg) => logger.debug(msg),
});

export const connectDB = async () => {
  try {
    logger.info('Trying to connect to database...');
    await sequelize.authenticate();
    logger.info('✅ Database connected');
  } catch (err) {
        logger.error('❌ Database connection error', {
      error: err?.message,
      stack: err?.stack,
    });
    process.exit(1);
  }
};

import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import logger from './logger.js';

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  logger.error('GEMINI_API_KEY is missing in .env');
  throw new Error('GEMINI_API_KEY is missing in .env');
}

export const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
logger.info('Gemini client initialized');
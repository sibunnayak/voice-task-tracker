import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import taskRoutes from './routes/taskroutes.js';
import voiceRoutes from './routes/voiceroutes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import morgan from 'morgan';
import logger from './config/logger.js';

dotenv.config();

const app = express();

app.use(
  cors({
    origin: [process.env.FRONTEND_API_BASE_URL],
  })
);

app.use(express.json());
app.use(
  morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  })
);
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/tasks', taskRoutes);
app.use('/api/voice', voiceRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

export default app;

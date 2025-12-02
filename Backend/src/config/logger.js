import winston from 'winston';

const { combine, timestamp, printf, colorize, json } = winston.format;

const logFormat = printf(({ level, message, timestamp, ...meta }) => {
  const metaString =
    meta && Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} [${level}]: ${message}${metaString}`;
});

const logger = winston.createLogger({
  level:
    process.env.LOG_LEVEL ||
    (process.env.NODE_ENV === 'development' ? 'debug' : 'info'),
  format:
    process.env.NODE_ENV === 'development'
      ? combine(colorize(), timestamp(), logFormat)
      : combine(timestamp(), json()),
  transports: [
    new winston.transports.Console(),
    ...(process.env.NODE_ENV === 'production'
      ? [
          new winston.transports.File({
            filename: 'logs/app.log',
            maxsize: 5 * 1024 * 1024, // 5 MB
            maxFiles: 5,
          }),
        ]
      : []),
  ],
});

export default logger;

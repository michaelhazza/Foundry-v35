import winston from 'winston';
import { config } from '../config.js';

const sensitiveFields = ['password', 'token', 'apiKey', 'secret', 'passwordHash', 'credentials'];

const redactSensitive = winston.format((info) => {
  for (const field of sensitiveFields) {
    if (info[field]) {
      info[field] = '[REDACTED]';
    }
  }
  return info;
});

export const logger = winston.createLogger({
  level: config.isDev ? 'debug' : 'info',
  format: winston.format.combine(
    redactSensitive(),
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: config.isDev
        ? winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          )
        : winston.format.json(),
    }),
  ],
});

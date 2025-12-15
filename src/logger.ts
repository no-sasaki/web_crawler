import winston, { transport } from 'winston';

let logger: winston.Logger;

/**
 * Creates and configures the global logger instance.
 * @param logFile - Path to the log file.
 * @param verbose - Whether to enable more verbose logging.
 */
export function createLogger(logFile: string, verbose: boolean): void {
  const consoleTransport = new winston.transports.Console({
    format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
    )
  });

  const transports: transport[] = [consoleTransport];
  if(logFile) {
    transports.push(new winston.transports.File({
        filename: logFile,
        format: winston.format.json(),
    }));
  }

  logger = winston.createLogger({
    level: verbose ? 'debug' : 'info',
    format: winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DDTHH:mm:ssZ' }),
      winston.format.errors({ stack: true }),
      winston.format.json()
    ),
    transports: transports,
  });
}

/**
 * Returns the global logger instance.
 * @returns The winston logger.
 */
export function getLogger(): winston.Logger {
  if (!logger) {
    // Create a default logger if not initialized
    createLogger('', false);
  }
  return logger;
}

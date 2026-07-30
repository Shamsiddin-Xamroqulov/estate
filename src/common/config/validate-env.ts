import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const REQUIRED = ['DATABASE_URL', 'JWT_SECRET'] as const;

export function validateEnv(config: ConfigService): void {
  const logger = new Logger('Config');
  const missing = REQUIRED.filter((key) => !config.get<string>(key));
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }

  const jwtSecret = config.get<string>('JWT_SECRET', '');
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters');
  }

  if (
    config.get<string>('NODE_ENV') === 'production' &&
    config.get<string>('CORS_ORIGIN', '*') === '*'
  ) {
    logger.warn(
      'CORS_ORIGIN is "*" in production — lock this down to known origins',
    );
  }
}

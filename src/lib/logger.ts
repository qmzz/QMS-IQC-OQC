import { prisma } from '@/lib/db';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogEntry {
  level: LogLevel;
  message: string;
  context?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

class Logger {
  private context: string;

  constructor(context: string = 'app') {
    this.context = context;
  }

  private async log(level: LogLevel, message: string, metadata?: Record<string, unknown>) {
    const entry: LogEntry = {
      level,
      message,
      context: this.context,
      metadata,
      timestamp: new Date(),
    };

    // Console output
    const prefix = '[' + entry.timestamp.toISOString() + '] [' + level.toUpperCase() + '] [' + this.context + ']';
    if (level === 'error') {
      console.error(prefix, message, metadata || '');
    } else if (level === 'warn') {
      console.warn(prefix, message, metadata || '');
    } else {
      console.log(prefix, message, metadata || '');
    }

    // Persist to audit log for important events
    if (level === 'error' || level === 'warn') {
      try {
        await prisma.auditLog.create({
          data: {
            action: level,
            entityType: 'System',
            entityId: 'system',
            entityName: this.context,
            detail: message + (metadata ? ' | ' + JSON.stringify(metadata) : ''),
          },
        });
      } catch {
        // Ignore audit log failures
      }
    }
  }

  info(message: string, metadata?: Record<string, unknown>) {
    return this.log('info', message, metadata);
  }

  warn(message: string, metadata?: Record<string, unknown>) {
    return this.log('warn', message, metadata);
  }

  error(message: string, metadata?: Record<string, unknown>) {
    return this.log('error', message, metadata);
  }

  debug(message: string, metadata?: Record<string, unknown>) {
    return this.log('debug', message, metadata);
  }
}

export function createLogger(context: string): Logger {
  return new Logger(context);
}

export const logger = createLogger('qms');

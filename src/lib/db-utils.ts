// Database transaction and concurrency utilities

// Optimistic locking helper - adds version check to updates
export function withVersion<T extends { updatedAt: Date }>(
  data: T,
  expectedVersion: Date
): boolean {
  return data.updatedAt.getTime() === expectedVersion.getTime();
}

// Transaction retry wrapper for SQLite concurrency
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  let lastError: Error | null = null;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err as Error;
      const code = typeof err === 'object' && err !== null && 'code' in err ? err.code : undefined;
      if (code === 'P2034') {
        // Transaction conflict - retry
        await new Promise(r => setTimeout(r, Math.random() * 100 * (i + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

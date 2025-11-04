export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts: number;
    delayMs: number;
  },
): Promise<T> {
  for (let i = 0; i < options.maxAttempts; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === options.maxAttempts - 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, options.delayMs));
    }
  }
  throw new Error("Retry failed");
}

export async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export function escapeShell(str: string): string {
  return str.replace(/'/g, "'\\''");
}

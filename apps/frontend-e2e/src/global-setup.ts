import { request } from '@playwright/test';

export default async function globalSetup(): Promise<void> {
  const context = await request.newContext({ ignoreHTTPSErrors: true });
  try {
    const response = await context.get('https://lab.test/', {
      maxRedirects: 0,
    });
    if (response.status() !== 302) {
      throw new Error(`unexpected status ${response.status()}`);
    }
  } catch (cause) {
    throw new Error(
      'The local stack is not running. Start it with: npm run stack:up',
      { cause },
    );
  } finally {
    await context.dispose();
  }
}

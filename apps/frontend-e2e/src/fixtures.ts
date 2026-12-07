import { test as base, expect } from '@playwright/test';

export const HOSTS = {
  lab: 'https://lab.localhost',
  news: 'https://news.localhost',
  shop: 'https://shop.localhost',
  tracker: 'https://tracker.localhost',
} as const;

const OWN_HOSTNAMES: readonly string[] = Object.values(HOSTS).map(
  (origin) => new URL(origin).hostname,
);

interface Fixtures {
  ownHostsOnly: void;
}

export const test = base.extend<Fixtures>({
  // Listens only. Routing requests would switch off the browser's HTTP cache.
  ownHostsOnly: [
    async ({ context }, use) => {
      const foreign = new Set<string>();
      context.on('request', (request) => {
        const url = new URL(request.url());
        if (
          url.protocol.startsWith('http') &&
          !OWN_HOSTNAMES.includes(url.hostname)
        ) {
          foreign.add(url.hostname);
        }
      });
      await use();
      if (foreign.size > 0) {
        throw new Error(
          `Requests left the four domains: ${[...foreign].join(', ')}`,
        );
      }
    },
    { auto: true },
  ],
});

export { expect };

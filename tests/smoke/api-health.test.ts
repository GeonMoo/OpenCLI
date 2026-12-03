import { describe, expect, it } from 'vitest';
import { parseJsonOutput, runCli } from '../e2e/helpers.js';

// One representative endpoint per public API family. Offline adapter tests own
// parsing and pagination; these checks detect live service/schema drift.
describe('public API health', () => {
  it.for([
    { args: ['hackernews', 'top', '--limit', '3'], fields: ['title', 'score', 'rank'] },
    { args: ['v2ex', 'hot', '--limit', '3'], fields: ['title'] },
    { args: ['apple-podcasts', 'search', 'technology', '--limit', '3'], fields: ['id', 'title', 'author'] },
    { args: ['dictionary', 'search', 'serendipity'], fields: ['word', 'definition'] },
  ])('$args returns structured rows', async ({ args, fields }, { skip }) => {
    const result = await runCli([...args, '-f', 'json']);
    if (process.env.GITHUB_ACTIONS === 'true' && args[0] === 'dictionary' && result.code !== 0
      && result.stdout.includes('HTTP 403 Forbidden from https://api.dictionaryapi.dev/')) {
      skip('Free Dictionary API denied access from the GitHub runner (HTTP 403)');
    }
    expect(result.code, result.stderr || result.stdout).toBe(0);
    const rows = parseJsonOutput(result.stdout);
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.length).toBeGreaterThan(0);
    for (const field of fields) expect(rows[0]).toHaveProperty(field);
  }, 30_000);
});

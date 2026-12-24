import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeBestStreak,
  normalizeCalendar,
  fetchAvatarDataUri,
  fetchGitHubActivity,
} from '../scripts/github.mjs';

const sampleFallback = {
  totalContributions: 110,
  bestStreak: 4,
  shippedLabel: '2 Live',
  weeks: Array.from({ length: 26 }, () => [0, 0, 0, 0, 0, 0, 0]),
};

test('computeBestStreak computes longest consecutive active days across week boundaries', () => {
  const weeks = [
    {
      contributionDays: [
        { contributionCount: 0 },
        { contributionCount: 1 },
        { contributionCount: 3 },
        { contributionCount: 0 },
        { contributionCount: 2 },
        { contributionCount: 5 },
        { contributionCount: 1 },
      ],
    },
    {
      contributionDays: [
        { contributionCount: 4 },
        { contributionCount: 2 },
        { contributionCount: 0 },
        { contributionCount: 1 },
        { contributionCount: 0 },
        { contributionCount: 0 },
        { contributionCount: 0 },
      ],
    },
  ];
  assert.equal(computeBestStreak(weeks), 5);
});

test('computeBestStreak returns 0 for empty or all-zero weeks', () => {
  assert.equal(computeBestStreak([]), 0);
  assert.equal(
    computeBestStreak([
      { contributionDays: [{ contributionCount: 0 }, { contributionCount: 0 }] },
    ]),
    0
  );
});

test('normalizeCalendar slices to latest 26 weeks, pads short input, and maps counts to levels 0..4', () => {
  const weeks = [
    {
      contributionDays: [
        { contributionCount: 0 },
        { contributionCount: 1 },
        { contributionCount: 3 },
        { contributionCount: 6 },
        { contributionCount: 12 },
        { contributionCount: 2 },
        { contributionCount: 0 },
      ],
    },
  ];
  const grid = normalizeCalendar(weeks, 26);
  assert.equal(grid.length, 26);
  assert.deepEqual(grid[0], [0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(grid[25], [0, 1, 2, 3, 4, 1, 0]);
});

test('fetchAvatarDataUri embeds valid image responses and returns null for non-image or error responses', async () => {
  const fakePng = new Uint8Array([137, 80, 78, 71]);
  const okFetch = async () => ({
    ok: true,
    headers: new Headers({ 'content-type': 'image/png' }),
    arrayBuffer: async () => fakePng.buffer,
  });

  const uri = await fetchAvatarDataUri('mostafa-aborizka', okFetch);
  assert.equal(uri, `data:image/png;base64,${Buffer.from(fakePng).toString('base64')}`);

  const htmlFetch = async () => ({
    ok: true,
    headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
    arrayBuffer: async () => new Uint8Array([60, 104, 116, 109, 108, 62]).buffer,
  });
  assert.equal(await fetchAvatarDataUri('mostafa-aborizka', htmlFetch), null);

  const errFetch = async () => ({
    ok: false,
    status: 404,
    headers: new Headers(),
    arrayBuffer: async () => new ArrayBuffer(0),
  });
  assert.equal(await fetchAvatarDataUri('mostafa-aborizka', errFetch), null);
});

test('fetchGitHubActivity parses live GraphQL contributionCalendar and avatar', async () => {
  const fakePng = new Uint8Array([1, 2, 3]);
  const mockFetch = async (url) => {
    if (String(url).includes('graphql')) {
      return {
        ok: true,
        json: async () => ({
          data: {
            user: {
              contributionsCollection: {
                contributionCalendar: {
                  totalContributions: 245,
                  weeks: [
                    {
                      contributionDays: [
                        { contributionCount: 2 },
                        { contributionCount: 4 },
                        { contributionCount: 1 },
                        { contributionCount: 0 },
                        { contributionCount: 7 },
                        { contributionCount: 11 },
                        { contributionCount: 0 },
                      ],
                    },
                  ],
                },
              },
            },
          },
        }),
      };
    }
    return {
      ok: true,
      headers: new Headers({ 'content-type': 'image/png' }),
      arrayBuffer: async () => fakePng.buffer,
    };
  };

  const result = await fetchGitHubActivity({
    username: 'mostafa-aborizka',
    token: 'test-token',
    fallback: sampleFallback,
    fetchFn: mockFetch,
  });

  assert.equal(result.isLive, true);
  assert.equal(result.totalContributions, 245);
  assert.equal(result.bestStreak, 3);
  assert.equal(result.shippedLabel, '2 Live');
  assert.equal(result.weeks.length, 26);
  assert.deepEqual(result.weeks[25], [1, 2, 1, 0, 3, 4, 0]);
  assert.ok(result.avatarDataUri?.startsWith('data:image/png;base64,'));
});

test('fetchGitHubActivity falls back cleanly when token is missing, GraphQL fails, or network throws', async () => {
  const noToken = await fetchGitHubActivity({
    username: 'mostafa-aborizka',
    token: '',
    fallback: sampleFallback,
    fetchFn: async () => {
      throw new Error('offline');
    },
  });
  assert.equal(noToken.isLive, false);
  assert.equal(noToken.totalContributions, 110);
  assert.equal(noToken.bestStreak, 4);
  assert.equal(noToken.avatarDataUri, null);

  const httpErr = await fetchGitHubActivity({
    username: 'mostafa-aborizka',
    token: 'bad-token',
    fallback: sampleFallback,
    fetchFn: async () => ({ ok: false, status: 401, headers: new Headers() }),
  });
  assert.equal(httpErr.isLive, false);
  assert.equal(httpErr.totalContributions, 110);
});

test('normalizeCalendar slices when given more than 26 weeks', () => {
  const weeks = Array.from({ length: 30 }, (_, idx) => ({
    contributionDays: Array.from({ length: 7 }, () => ({
      contributionCount: idx >= 29 ? 10 : 0,
    })),
  }));
  const grid = normalizeCalendar(weeks, 26);
  assert.equal(grid.length, 26);
  assert.deepEqual(grid[0], [0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(grid[25], [4, 4, 4, 4, 4, 4, 4]);
});

test('fetchAvatarDataUri returns null for empty 0-byte image responses', async () => {
  const emptyPngFetch = async () => ({
    ok: true,
    headers: new Headers({ 'content-type': 'image/png' }),
    arrayBuffer: async () => new ArrayBuffer(0),
  });
  assert.equal(await fetchAvatarDataUri('mostafa-aborizka', emptyPngFetch), null);
});

test('fetchGitHubActivity rejects HTTP 200 GraphQL errors payload, HTTP 500, null user, and network throws with warnings', async () => {
  const gqlErrorFetch = async (url) => {
    if (String(url).includes('graphql')) {
      return {
        ok: true,
        json: async () => ({
          errors: [{ message: 'Resource not accessible by integration' }],
          data: {
            user: {
              contributionsCollection: {
                contributionCalendar: { totalContributions: 0, weeks: [] },
              },
            },
          },
        }),
      };
    }
    return { ok: false, status: 404, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0) };
  };

  const errRes = await fetchGitHubActivity({
    username: 'mostafa-aborizka',
    token: 'tok',
    fallback: sampleFallback,
    fetchFn: gqlErrorFetch,
  });
  assert.equal(errRes.isLive, false);
  assert.equal(errRes.totalContributions, 110);
  assert.ok(Array.isArray(errRes.warnings) && errRes.warnings.some((w) => w.includes('Resource not accessible')));

  const throwRes = await fetchGitHubActivity({
    username: 'mostafa-aborizka',
    token: 'tok',
    fallback: sampleFallback,
    fetchFn: async () => {
      throw new Error('ECONNRESET');
    },
  });
  assert.equal(throwRes.isLive, false);
  assert.ok(Array.isArray(throwRes.warnings) && throwRes.warnings.some((w) => w.includes('ECONNRESET')));

  const nullUserRes = await fetchGitHubActivity({
    username: 'mostafa-aborizka',
    token: 'tok',
    fallback: sampleFallback,
    fetchFn: async (url) => {
      if (String(url).includes('graphql')) {
        return { ok: true, json: async () => ({ data: { user: null } }) };
      }
      return { ok: false, status: 500, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0) };
    },
  });
  assert.equal(nullUserRes.isLive, false);
  assert.equal(nullUserRes.avatarIsLive, false);
});

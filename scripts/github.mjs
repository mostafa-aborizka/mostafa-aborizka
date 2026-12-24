const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';
const REQUEST_TIMEOUT_MS = 10_000;

const CONTRIBUTIONS_QUERY = `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
            }
          }
        }
      }
    }
  }
`;

/**
 * Compute the longest consecutive streak of days with contributionCount > 0.
 * @param {Array<{ contributionDays?: Array<{ contributionCount?: number }> }>} weeks
 * @returns {number}
 */
export function computeBestStreak(weeks) {
  if (!Array.isArray(weeks) || weeks.length === 0) return 0;
  let best = 0;
  let current = 0;

  for (const week of weeks) {
    const days = Array.isArray(week?.contributionDays) ? week.contributionDays : [];
    for (const day of days) {
      const count = Number(day?.contributionCount ?? 0);
      if (Number.isFinite(count) && count > 0) {
        current += 1;
        if (current > best) best = current;
      } else {
        current = 0;
      }
    }
  }
  return best;
}

function countToLevel(count) {
  const n = Number(count ?? 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  if (n <= 2) return 1;
  if (n <= 5) return 2;
  if (n <= 9) return 3;
  return 4;
}

/**
 * Slice GitHub contribution calendar weeks to the latest `maxWeeks` columns
 * (padding left with zero-filled weeks if fewer) and map counts to intensity 0..4.
 * @param {Array<{ contributionDays?: Array<{ contributionCount?: number }> }>} weeks
 * @param {number} maxWeeks
 * @returns {number[][]}
 */
export function normalizeCalendar(weeks, maxWeeks = 26) {
  const safeWeeks = Array.isArray(weeks) ? weeks : [];
  const recent = safeWeeks.slice(-maxWeeks);
  const padCount = Math.max(0, maxWeeks - recent.length);
  const grid = [];

  for (let i = 0; i < padCount; i += 1) {
    grid.push([0, 0, 0, 0, 0, 0, 0]);
  }

  for (const week of recent) {
    const days = Array.isArray(week?.contributionDays) ? week.contributionDays : [];
    const col = [];
    for (let d = 0; d < 7; d += 1) {
      col.push(countToLevel(days[d]?.contributionCount ?? 0));
    }
    grid.push(col);
  }

  return grid;
}

/**
 * Fetch GitHub user avatar as a base64 data URI, returning null on non-image or error.
 * @param {string} username
 * @param {typeof fetch} [fetchFn]
 * @returns {Promise<string | null>}
 */
export async function fetchAvatarDataUri(username, fetchFn = fetch) {
  try {
    const url = `https://github.com/${encodeURIComponent(username)}.png?size=200`;
    const res = await fetchFn(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { 'User-Agent': 'mostafa-aborizka-profile-generator' },
    });
    if (!res?.ok) return null;

    const rawType = res.headers?.get?.('content-type') || '';
    const mime = rawType.split(';')[0].trim().toLowerCase();
    if (!mime.startsWith('image/')) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0) return null;

    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

/**
 * Fetch live GitHub contribution calendar and avatar, falling back cleanly when
 * token is absent, GraphQL fails, or the environment is offline.
 */
export async function fetchGitHubActivity({
  username,
  token = '',
  fallback,
  fetchFn = fetch,
}) {
  const warnings = [];
  const avatarDataUri = await fetchAvatarDataUri(username, fetchFn);
  const avatarIsLive = avatarDataUri !== null;
  if (!avatarIsLive) {
    warnings.push(`Avatar fetch for "${username}" failed; using fallback silhouette.`);
  }

  const baseFallback = {
    totalContributions: Number(fallback?.totalContributions ?? 0),
    bestStreak: Number(fallback?.bestStreak ?? 0),
    shippedLabel: String(fallback?.shippedLabel ?? '2 Live'),
    weeks: Array.isArray(fallback?.weeks) ? fallback.weeks : [],
    avatarDataUri,
    avatarIsLive,
    isLive: false,
    warnings,
  };

  if (!token) {
    warnings.push('No GITHUB_TOKEN provided; using fallback contribution activity.');
    return baseFallback;
  }

  try {
    const res = await fetchFn(GITHUB_GRAPHQL_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'mostafa-aborizka-profile-generator',
      },
      body: JSON.stringify({
        query: CONTRIBUTIONS_QUERY,
        variables: { login: username },
      }),
    });

    if (!res?.ok) {
      warnings.push(`GitHub GraphQL returned HTTP ${res?.status ?? 'unknown'}; using fallback activity.`);
      return baseFallback;
    }

    const payload = await res.json();
    if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
      const msg = payload.errors.map((e) => e?.message || 'GraphQL error').join('; ');
      warnings.push(`GitHub GraphQL errors: ${msg}; using fallback activity.`);
      return baseFallback;
    }

    const calendar = payload?.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar || !Array.isArray(calendar.weeks)) {
      warnings.push('GitHub GraphQL response missing contributionCalendar; using fallback activity.');
      return baseFallback;
    }

    const totalContributions = Number(calendar.totalContributions ?? 0);
    const bestStreak = computeBestStreak(calendar.weeks);
    const weeks = normalizeCalendar(calendar.weeks, 26);

    return {
      totalContributions: Number.isFinite(totalContributions) ? totalContributions : baseFallback.totalContributions,
      bestStreak,
      shippedLabel: baseFallback.shippedLabel,
      weeks,
      avatarDataUri,
      avatarIsLive,
      isLive: true,
      warnings,
    };
  } catch (err) {
    warnings.push(`GitHub GraphQL request failed (${err?.message || 'network error'}); using fallback activity.`);
    return baseFallback;
  }
}

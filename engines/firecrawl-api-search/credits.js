const CREDITS_URL = "https://api.firecrawl.dev/v2/team/credit-usage";

const CACHE_TTL = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15000;

// Coût d'une recherche : 2 crédits, quel que soit le limit demandé.
const CREDITS_PER_SEARCH = 2;

let cache = null;
const pending = new Map();

export const daysUntil = (isoDate, now = new Date()) => {
  const end = new Date(isoDate).getTime();
  const start = now.getTime();

  if (!Number.isFinite(end)) return null;

  return Math.max(Math.ceil((end - start) / 86400000), 0);
};

export async function fetchCredits({ apiKey, doFetch = fetch }) {
  const cacheKey = apiKey;

  if (cache?.key === cacheKey && Date.now() - cache.time < CACHE_TTL) {
    return cache.value;
  }

  if (pending.has(cacheKey)) return pending.get(cacheKey);

  const request = (async () => {
    const response = await doFetch(CREDITS_URL, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return { error: "Invalid Firecrawl API key.", status: 502 };
      }

      if (response.status === 404) {
        return {
          error: "No credit usage information available for this team.",
          status: 502,
        };
      }

      if (response.status === 429) {
        return {
          error: "Firecrawl rate limit reached. Try again shortly.",
          status: 503,
        };
      }

      return {
        error: `Firecrawl credits error (HTTP ${response.status}).`,
        status: 502,
      };
    }

    const payload = await response.json();
    const data = payload?.data;

    const remainingCredits = Number(data?.remainingCredits);
    const planCredits = Number(data?.planCredits);

    if (!Number.isFinite(remainingCredits)) {
      return { error: "Unexpected credits response.", status: 502 };
    }

    const billingPeriodStart = data?.billingPeriodStart ?? null;
    const billingPeriodEnd = data?.billingPeriodEnd ?? null;

    return {
      remainingCredits,
      planCredits: Number.isFinite(planCredits) ? planCredits : null,
      usedCredits:
        Number.isFinite(planCredits) && planCredits > 0
          ? Math.max(planCredits - remainingCredits, 0)
          : null,
      billingPeriodStart,
      billingPeriodEnd,
      daysRemaining: billingPeriodEnd ? daysUntil(billingPeriodEnd) : null,
      estimatedSearches: Math.floor(remainingCredits / CREDITS_PER_SEARCH),
      creditsPerSearch: CREDITS_PER_SEARCH,
    };
  })();

  pending.set(cacheKey, request);

  try {
    const value = await request;
    if (!value.error) cache = { key: cacheKey, time: Date.now(), value };
    return value;
  } finally {
    pending.delete(cacheKey);
  }
}

const USAGE_URL = "https://api.tavily.com/usage";

const CACHE_TTL = 5 * 60 * 1000;

// Pay-as-you-go rate, in USD per credit.
const COST_PER_CREDIT_USD = 0.008;

let cache = null;
const pending = new Map();

export async function fetchUsage({ apiKey, doFetch = fetch }) {
  const cacheKey = apiKey;

  if (cache?.key === cacheKey && Date.now() - cache.time < CACHE_TTL) {
    return cache.value;
  }

  if (pending.has(cacheKey)) return pending.get(cacheKey);

  const request = (async () => {
    const response = await doFetch(USAGE_URL, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(15000),

    });

    if (!response.ok) {
      if (response.status === 401) {
        return { error: "Invalid Tavily API key.", status: 502 };
      }

      if (response.status === 429) {
        return {
          error: "Tavily rate limit reached. Try again shortly.",
          status: 503,
        };
      }

      return {
        error: `Tavily usage error (HTTP ${response.status}).`,
        status: 502,
      };
    }

    const data = await response.json();

    const key = data?.key ?? {};
    const account = data?.account ?? {};

    // Limit and usage live at the account level on free plans, and at the
    // key level on paid keys with an individual cap. Prefer whichever is set.
    const rawLimit = Number.isFinite(key?.limit)
      ? key.limit
      : account?.plan_limit;
    const rawUsage = Number.isFinite(key?.usage)
      ? key.usage
      : account?.plan_usage;

    const usageCredits = Number.isFinite(rawUsage) ? rawUsage : null;
    const limit = Number.isFinite(rawLimit) ? rawLimit : null;

    // Only treat the response as invalid when neither level reports usage.
    if (usageCredits === null && limit === null) {
      return { error: "Unexpected usage response.", status: 502 };
    }

    const remaining =
      usageCredits === null || limit === null
        ? null
        : Math.max(limit - usageCredits, 0);

    const percentUsed =
      usageCredits === null || limit === null || limit === 0
        ? null
        : Math.min(Math.round((usageCredits / limit) * 100), 100);

    return {
      creditsUsed: usageCredits,
      creditsLimit: limit,
      creditsRemaining: remaining,
      percentUsed,
      estimatedCostUsd:
        usageCredits === null
          ? null
          : Number((usageCredits * COST_PER_CREDIT_USD).toFixed(4)),
      costPerCreditUsd: COST_PER_CREDIT_USD,
      searchUsage: key?.search_usage ?? null,
      extractUsage: key?.extract_usage ?? null,
      crawlUsage: key?.crawl_usage ?? null,
      mapUsage: key?.map_usage ?? null,
      researchUsage: key?.research_usage ?? null,
      planUsage: account?.plan_usage ?? null,
      planLimit: account?.plan_limit ?? null,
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

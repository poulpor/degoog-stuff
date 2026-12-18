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
    const usage = Number(data?.key?.usage);

    if (!Number.isFinite(usage)) {
      return { error: "Unexpected usage response.", status: 502 };
    }

    // limit is null when the key is unlimited.
    const rawLimit = data?.key?.limit;
    const limit = Number.isFinite(rawLimit) ? rawLimit : null;
    const remaining = limit === null ? null : Math.max(limit - usage, 0);
    const percentUsed =
      limit === null ? null : Math.min(Math.round((usage / limit) * 100), 100);

    return {
      creditsUsed: usage,
      creditsLimit: limit,
      creditsRemaining: remaining,
      percentUsed,
      estimatedCostUsd: Number((usage * COST_PER_CREDIT_USD).toFixed(4)),
      costPerCreditUsd: COST_PER_CREDIT_USD,
      searchUsage: data?.key?.search_usage ?? null,
      extractUsage: data?.key?.extract_usage ?? null,
      crawlUsage: data?.key?.crawl_usage ?? null,
      mapUsage: data?.key?.map_usage ?? null,
      researchUsage: data?.key?.research_usage ?? null,
      planUsage: data?.account?.plan_usage ?? null,
      planLimit: data?.account?.plan_limit ?? null,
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
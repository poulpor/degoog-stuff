const CREDITS_URL = "https://admin-api.exa.ai/team-management/credits";

const CACHE_TTL = 5 * 60 * 1000;

// Tarif indicatif d'une recherche auto avec highlights, en USD.
// Sert uniquement à l'estimation ; la valeur fiable reste creditsUsd.
const SEARCH_COST_USD = 0.005;

let cache = null;
const pending = new Map();

const daysUntil = (isoDate, now = new Date()) => {
  const end = new Date(isoDate).getTime();
  if (!Number.isFinite(end)) return null;
  return Math.max(Math.ceil((end - now.getTime()) / 86400000), 0);
};

export async function fetchCredits({ serviceKey, doFetch = fetch }) {
  const cacheKey = serviceKey;

  if (cache?.key === cacheKey && Date.now() - cache.time < CACHE_TTL) {
    return cache.value;
  }

  if (pending.has(cacheKey)) return pending.get(cacheKey);

  const request = (async () => {
    const response = await doFetch(CREDITS_URL, {
      headers: {
        Accept: "application/json",
        "x-api-key": serviceKey,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        return { error: "Invalid Exa service key.", status: 502 };
      }

      if (response.status === 404) {
        return {
          error: "No billing account found for this team.",
          status: 502,
        };
      }

      if (response.status === 429) {
        return {
          error: "Exa rate limit reached. Try again shortly.",
          status: 503,
        };
      }

      return {
        error: `Exa credits error (HTTP ${response.status}).`,
        status: 502,
      };
    }

    const data = await response.json();
    const creditsUsd = Number(data?.credits_usd);

    if (!Number.isFinite(creditsUsd)) {
      return { error: "Unexpected credits response.", status: 502 };
    }

    const expiringCredits = (data?.expiring_credits ?? [])
      .map((entry) => ({
        amountUsd: Number(entry?.amount_usd) || 0,
        expiresAt: entry?.expires_at ?? null,
      }))
      .filter((entry) => entry.expiresAt)
      .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt));

    const next = expiringCredits[0] ?? null;

    return {
      creditsUsd,
      estimatedSearches: Math.floor(creditsUsd / SEARCH_COST_USD),
      searchCostUsd: SEARCH_COST_USD,
      expiringCredits,
      nextExpiryAt: next?.expiresAt ?? null,
      nextExpiryAmountUsd: next?.amountUsd ?? null,
      daysUntilNextExpiry: next ? daysUntil(next.expiresAt) : null,
      generatedAt: data?.metadata?.generated_at ?? null,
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
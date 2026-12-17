const USAGE_URL = "https://api.staan.ai/v1/usage";
const CACHE_TTL = 60 * 60 * 1000;
const MAX_PERIOD_DAYS = 366;

let cache = null;
const pending = new Map();

export const isValidDate = (value) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());

export const validatePeriod = (from, to) => {
  if (!isValidDate(from) || !isValidDate(to)) {
    return { ok: false, error: "Dates must use YYYY-MM-DD format." };
  }

  const start = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);

  if (start > end) {
    return {
      ok: false,
      error: "Start date must be before or equal to end date.",
    };
  }

  const days = (end - start) / 86400000 + 1;

  if (days > MAX_PERIOD_DAYS) {
    return { ok: false, error: "The period cannot exceed 366 days." };
  }

  return { ok: true, days };
};

export const currentMonthPeriod = (now = new Date()) => {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));

  const format = (date) => date.toISOString().slice(0, 10);

  return { from: format(start), to: format(end) };
};

export async function fetchUsage({ consoleKey, from, to, keyId, doFetch = fetch }) {
  const cacheKey = `${consoleKey}:${from}:${to}:${keyId ?? ""}`;

  if (cache?.key === cacheKey && Date.now() - cache.time < CACHE_TTL) {
    return cache.value;
  }

  if (pending.has(cacheKey)) return pending.get(cacheKey);

  const request = (async () => {
    const params = new URLSearchParams({
      from,
      to,
      granularity: "monthly",
    });

    if (keyId) params.set("key_id", keyId);

    const response = await doFetch(`${USAGE_URL}?${params}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${consoleKey}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        return { error: "Invalid console API key.", status: 502 };
      }

      if (response.status === 403) {
        return {
          error: "This key cannot read usage. Use a console key.",
          status: 502,
        };
      }

      if (response.status === 410) {
        return {
          error: "This key has expired or been revoked.",
          status: 502,
        };
      }

      if (response.status === 429) {
        return {
          error: "staan rate limit reached. Try again shortly.",
          status: 503,
        };
      }

      return {
        error: `staan usage error (HTTP ${response.status}).`,
        status: 502,
      };
    }

    const data = await response.json();
    const webSearch = data?.total?.web_search ?? 0;
    const webSearchForAi = data?.total?.web_search_for_ai ?? 0;

    return {
      from: data?.from ?? from,
      to: data?.to ?? to,
      webSearch,
      webSearchForAi,
      billedTotal: data?.total?.total ?? webSearch + webSearchForAi,
      keys: (data?.keys ?? []).map((key) => ({
        keyId: key?.key_id ?? "",
        name: key?.name ?? "",
        webSearch: key?.total?.web_search ?? 0,
      })),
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

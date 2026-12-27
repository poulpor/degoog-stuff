import { BALANCE_URL } from "./const/search.js";

const CACHE_TTL = 30 * 1000;

const REQUEST_TIMEOUT_MS = 15_000;

let cache = null;
const pending = new Map();

export async function fetchBalance({ apiKey, doFetch = fetch }) {
  const cacheKey = apiKey;

  if (cache?.key === cacheKey && Date.now() - cache.time < CACHE_TTL) {
    return cache.value;
  }

  if (pending.has(cacheKey)) return pending.get(cacheKey);

  const request = (async () => {
    const response = await doFetch(BALANCE_URL, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),   
      
    });

    if (!response.ok) {
      if (response.status === 401) {
        return { error: "Invalid Linkup API key.", status: 502 };
      }

      if (response.status === 402) {
        return { error: "Linkup credits are exhausted.", status: 503 };
      }

      if (response.status === 429) {
        return {
          error: "Linkup rate limit reached. Try again shortly.",
          status: 503,
        };
      }

      return {
        error: `Linkup balance error (HTTP ${response.status}).`,
        status: 502,
      };
    }

    const data = await response.json();
    const balance = Number(data?.balance);

    if (!Number.isFinite(balance)) {
      return { error: "Unexpected balance response.", status: 502 };
    }

    return { balance };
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

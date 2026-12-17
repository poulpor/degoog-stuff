import { BALANCE_URL } from "./const/search.js";

const CACHE_TTL = 30 * 1000;

let cache = null;

export async function fetchBalance({ apiKey, doFetch = fetch }) {
  const cacheKey = apiKey.slice(-6);

  if (cache?.key === cacheKey && Date.now() - cache.time < CACHE_TTL) {
    return cache.value;
  }

  const response = await doFetch(BALANCE_URL, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      return { error: "Invalid Linkup API key.", status: 502 };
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

  const value = { balance };

  cache = { key: cacheKey, time: Date.now(), value };
  return value;
}
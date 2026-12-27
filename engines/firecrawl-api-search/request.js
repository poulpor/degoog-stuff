import {
  API_URL,
  MAX_DOMAINS,
  MAX_LOCATION_LENGTH,
  PAGE_SIZE,
  SEARCH_TIMEOUT_MS,
  TBS_MAP,
  isCountryCode,
} from "./const/search.js";

export const SEARCH_URL = API_URL;

export const buildHeaders = (apiKey) => ({
  Authorization: `Bearer ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});

// Accepte une chaîne (séparée par espaces, virgules, points-virgules ou
// retours à la ligne) ou un tableau. Renvoie des noms d'hôte uniques,
// sans protocole, chemin ni port.
export const parseDomainList = (raw) => {
  const items = Array.isArray(raw) ? raw : String(raw ?? "").split(/[\s,;]+/);
  const hosts = new Set();

  for (const item of items) {
    const value = String(item ?? "").trim();
    if (!value) continue;

    try {
      const hasProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(value);
      const host = new URL(hasProtocol ? value : `https://${value}`).hostname.replace(/\.$/, "");
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)) hosts.add(host);
    } catch {
      // entrée invalide : ignorée
    }
  }

  return [...hosts].slice(0, MAX_DOMAINS);
};

export const buildSearchBody = (query, timeFilter, options = {}) => {
  const body = {
    query,
    limit: PAGE_SIZE,
    sources: ["web"],
    timeout: SEARCH_TIMEOUT_MS,
  };

  if (timeFilter && timeFilter !== "any" && timeFilter !== "custom") {
    const tbs = TBS_MAP[timeFilter];
    if (tbs) body.tbs = tbs;
  }

  if (options.safeSearch) body.safe = true;

  if (isCountryCode(options.country)) {
    body.country = options.country.toUpperCase();
  }

  const location = String(options.location ?? "").trim().slice(0, MAX_LOCATION_LENGTH);
  if (location) body.location = location;

  const include = parseDomainList(options.includeDomains);
  const exclude = parseDomainList(options.excludeDomains);

  // L'API décrit les deux filtres comme exclusifs : includeDomains l'emporte.
  if (include.length) body.includeDomains = include;
  else if (exclude.length) body.excludeDomains = exclude;

  return body;
};

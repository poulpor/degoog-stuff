// API Web Search de Staan
// Documentation : https://docs.staan.ai/api/search
//
// D'après la doc : "count" est fixé à 10 côté API,
// "offset" ∈ { 0, 10, 20, 30 } → 4 pages de résultats maximum.
// Pas de paramètre "freshness" ni de safe-search documentés.
import { MARKETS, DEFAULT_MARKET } from "./regions.js";

export const API_URL = "https://api.staan.ai/v2/search/web";

export const PAGE_SIZE = 10;

export const MAX_OFFSET = 30;

export const MARKET_VALUES = MARKETS;

export { DEFAULT_MARKET };

// Le champ "count" n'est pas envoyé : l'API le fixe elle-même à 10.
export const DEFAULT_SEARCH_BODY = {
  extra_snippets: false,
  max_snippets: 3,
  min_score: 0.1,
};

export const AUTH_HEADER = "Authorization";
export const BEARER_PREFIX = "Bearer ";

// Options de full_content d'après la documentation
export const FULL_CONTENT_TYPES = ["markdown", "html"];

export const isMarketAllowed = (market) => {
  if (!market) return false;
  return MARKET_VALUES.includes(String(market));
};

// Logique de pagination centralisée (offset = résultats sautés, pas des pages)
export const pageToOffset = (page) => {
  const requestedPage = Math.max((page || 1) - 1, 0);              // 0, 1, 2, 3...
  return Math.min(requestedPage * PAGE_SIZE, MAX_OFFSET);          // 0, 10, 20, 30
};

export const isPageInRange = (page) => ((page || 1) - 1) * PAGE_SIZE <= MAX_OFFSET;
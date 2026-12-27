// API Web Search de Staan
// Documentation : https://docs.staan.ai/api/search
// "count" fixé à 10, "offset" ∈ { 0, 10, 20, 30 } → 4 pages maximum.
import { MARKETS, DEFAULT_MARKET } from "./regions.js";

export const API_URL = "https://api.staan.ai/v2/search/web";

export const PAGE_SIZE = 10;
export const MAX_PAGE = 4;
export const MAX_QUERY_CHARS = 400;

export const MARKET_VALUES = MARKETS;
export { DEFAULT_MARKET };

export const SAFESEARCH_VALUES = ["off", "strict"];
export const DEFAULT_SAFESEARCH = "off";

export const isMarketAllowed = (market) => {
  if (!market) return false;
  return MARKET_VALUES.includes(String(market));
};

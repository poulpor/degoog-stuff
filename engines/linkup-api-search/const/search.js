export const API_URL = "https://api.linkup.so/v1/search";

export const BALANCE_URL = "https://api.linkup.so/v1/credits/balance";

// `flash` : alpha, <200 ms, sources classées sans LLM.
// `fast` : ~1 s, recommandé par la doc pour la plupart des usages agentiques.
// `standard` : 1–3 s, recherche agentique en une passe.
// `deep` n'est pas exposé : 5–30 s et 0,05 $ par appel.
export const DEPTHS = ["flash", "fast", "standard"];

export const DEFAULT_DEPTH = "standard";

export const DEPTH_LABELS = {
  flash: "Flash — lowest latency (alpha)",
  fast: "Fast — one-shot retrieval (~1s)",
  standard: "Standard — agentic single pass (1–3s)",
};

export const isDepthAllowed = (depth) => DEPTHS.includes(depth);

// Coût en dollars par appel, outputType = "searchResults".
export const DEPTH_COST_USD = {
  flash: 0.005,
  fast: 0.005,
  standard: 0.005,
  deep: 0.05,
};

export const DEFAULT_OUTPUT_TYPE = "searchResults";

export const DEFAULT_MAX_RESULTS = 10;

export const MAX_RESULTS = 20;

export const MAX_PAGE = 1;

export const isPageInRange = (page) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  return pageNumber <= MAX_PAGE;
};

export const FRESHNESS_DAYS = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
};
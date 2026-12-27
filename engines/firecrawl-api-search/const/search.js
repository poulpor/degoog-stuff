export const API_URL = "https://api.firecrawl.dev/v2/search";

// Firecrawl ne propose pas de pagination : une seule page de 10 résultats.
// Il facture 2 crédits par tranche de 10 résultats, avec un plancher de
// 2 crédits par recherche, donc demander moins ne réduit pas la facture.
export const PAGE_SIZE = 10;
export const MAX_PAGE = 1;

// Longueur maximale du paramètre `query` (documentation : maxLength 500).
export const MAX_QUERY_LENGTH = 500;

// Délai côté serveur (le défaut de l'API est de 60 000 ms).
export const SEARCH_TIMEOUT_MS = 15000;

// Plafonds de précaution choisis ici, non imposés par la documentation.
export const MAX_DOMAINS = 100;
export const MAX_LOCATION_LENGTH = 200;

export const TBS_MAP = {
  hour: "qdr:h",
  day: "qdr:d",
  week: "qdr:w",
  month: "qdr:m",
  year: "qdr:y",
};

export const isPageInRange = (page) => {
  const pageNumber = Number(page);
  return Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= MAX_PAGE;
};

export const isCountryCode = (value) => /^[A-Za-z]{2}$/.test(value ?? "");

export const estimateCredits = () => 2;

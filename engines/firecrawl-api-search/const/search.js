export const API_URL = "https://api.firecrawl.dev/v2/search";

// Firecrawl ne propose pas de pagination : une seule page de 10 résultats.
// Il facture 2 crédits par tranche de 10 résultats, avec un plancher de
// 2 crédits par recherche, donc demander moins ne réduit pas la facture.
export const PAGE_SIZE = 10;
export const MAX_PAGE = 1;

export const TBS_MAP = {
  hour: "qdrh",
  day: "qdrd",
  week: "qdrw",
  month: "qdrm",
  year: "qdry",
};

export const isPageInRange = (page) => {
  const pageNumber = Number(page);
  return Number.isInteger(pageNumber) && pageNumber === 1;
};

export const isCountryCode = (value) => /^[A-Za-z]{2}$/.test(value ?? "");

export const estimateCredits = () => 2;
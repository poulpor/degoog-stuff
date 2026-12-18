export const API_URL = "https://api.exa.ai/search";

// Exa n'expose pas de pagination : un appel renvoie numResults résultats.
export const PAGE_SIZE = 10;
export const MAX_PAGE = 1;

export const DEFAULT_TYPE = "auto";
export const TYPES = ["auto", "lite"];

export const FRESHNESS_HOURS = {
  hour: 1,
  day: 24,
  week: 168,
  month: 720,
  year: 8760,
};

export const isTypeAllowed = (value) => TYPES.includes(value);

export const isPageInRange = (page) => {
  const pageNumber = Number(page);
  return Number.isInteger(pageNumber) && pageNumber === 1;
};

export const isCountryCode = (value) => /^[A-Za-z]{2}$/.test(value ?? "");
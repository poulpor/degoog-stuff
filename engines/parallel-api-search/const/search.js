export const API_URL = "https://api.parallel.ai/v1/search";

export const MODES = ["basic", "fast", "turbo", "advanced"];
export const DEFAULT_MODE = "basic";

export const DEFAULT_MAX_RESULTS = 10;
export const MAX_RESULTS_LIMIT = 10;

export const DEFAULT_SNIPPET_CHARS = 400;

// Chaque entrée de search_queries : 200 caractères maximum.
export const MAX_QUERY_LENGTH = 200;

// Pas de pagination dans l'API : une seule page.
export const MAX_PAGE = 1;

export const isPageInRange = (page) => {
  const pageNumber = Number(page);
  return Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= MAX_PAGE;
};

// Codes acceptés par advanced_settings.location (liste de la documentation).
export const SUPPORTED_LOCATIONS = new Set([
  "ar", "au", "at", "be", "br", "ca", "cl", "cn", "dk", "fi", "fr", "de",
  "gr", "hk", "in", "id", "it", "jp", "my", "mx", "nl", "nz", "no", "ph",
  "pl", "pt", "ru", "sa", "za", "kr", "es", "se", "ch", "tw", "tr", "gb", "us",
]);

export const FRESHNESS_DAYS = { hour: 1, day: 1, week: 7, month: 30, year: 365 };

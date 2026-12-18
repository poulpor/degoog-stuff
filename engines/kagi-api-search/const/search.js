export const API_URL = "https://kagi.com/api/v1/search";

export const DEFAULT_WORKFLOW = "search";
export const DEFAULT_FORMAT = "json";

export const MIN_PAGE = 1;
export const MAX_PAGE = 10;

export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 1024;

// Kagi does not expose relative intervals beyond day/week/month.
// We use filters.after with an ISO date, which covers all values.
export const FRESHNESS_DAYS = {
  hour: 1,
  day: 1,
  week: 7,
  month: 30,
  year: 365,
};

export const isPageInRange = (page) => {
  const pageNumber = Number(page);
  return Number.isInteger(pageNumber) && pageNumber >= MIN_PAGE && pageNumber <= MAX_PAGE;
};

export const isRegionCode = (value) => /^[A-Za-z]{2}$/.test(value ?? "");
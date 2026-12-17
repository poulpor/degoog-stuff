import {
  API_URL,
  DEFAULT_DEPTH,
  DEFAULT_OUTPUT_TYPE,
  FRESHNESS_DAYS,
  isDepthAllowed,
  MAX_RESULTS,
} from "./const/search.js";

const toISODate = (date) => date.toISOString().slice(0, 10);

const resolveDateRange = (timeFilter) => {
  if (!timeFilter || timeFilter === "any" || timeFilter === "custom") {
    return null;
  }

  const days = FRESHNESS_DAYS[timeFilter];
  if (!days) return null;

  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);

  return { fromDate: toISODate(from), toDate: toISODate(to) };
};

export const buildSearchBody = (
  query,
  maxResults,
  timeFilter,
  options = {}
) => {
  const body = {
    q: query,
    depth: isDepthAllowed(options.depth) ? options.depth : DEFAULT_DEPTH,
    outputType: DEFAULT_OUTPUT_TYPE,
    maxResults: Math.min(Math.max(Number(maxResults) || 10, 1), MAX_RESULTS),
  };

  if (options.includeImages) body.includeImages = true;

  if (
    Number.isFinite(Number(options.maxTokensPerSnippet)) &&
    Number(options.maxTokensPerSnippet) > 0
  ) {
    body.maxTokensPerSnippet = Math.trunc(Number(options.maxTokensPerSnippet));
  }

  if (Array.isArray(options.includeDomains) && options.includeDomains.length) {
    body.includeDomains = options.includeDomains.slice(0, 100);
  }

  if (Array.isArray(options.excludeDomains) && options.excludeDomains.length) {
    body.excludeDomains = options.excludeDomains.slice(0, 100);
  }

  const range = resolveDateRange(timeFilter);
  if (range) {
    body.fromDate = range.fromDate;
    body.toDate = range.toDate;
  }

  return body;
};

export const buildHeaders = (apiKey) => ({
  Authorization: `Bearer ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});
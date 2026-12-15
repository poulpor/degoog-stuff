import {
  API_URL,
  DEFAULT_MARKET,
  DEFAULT_SEARCH_BODY,
  isMarketAllowed,
  pageToOffset,
} from "./const/search.js";

// Corps de requête POST pour l'API Web Search de Staan.
//
// Paramètres documentés : q, market, count, offset, extra_snippets,
// full_content, max_snippets, min_score, include_domains, exclude_domains.
export const buildSearchBody = (query, page, timeFilter, context, options = {}) => {
  const offset = pageToOffset(page);

  const body = { ...DEFAULT_SEARCH_BODY, q: query, offset };

  if (options.fullContent) body.full_content = options.fullContent;
  if (options.maxSnippets !== undefined) body.max_snippets = Number(options.maxSnippets);
  if (options.minScore !== undefined) body.min_score = Number(options.minScore);
  if (options.extraSnippets) body.extra_snippets = true;
  if (options.includeDomains !== undefined) body.include_domains = options.includeDomains;
  if (options.excludeDomains !== undefined) body.exclude_domains = options.excludeDomains;

  // Market : celui du contexte (si fourni et autorisé), puis celui du réglage, puis le défaut.
  // Un seul point de décision, toujours validé ; sinon on ne l'envoie pas (défaut API : fr-fr).
  const market = context?.market || options.market || DEFAULT_MARKET;
  if (isMarketAllowed(market)) body.market = market;

  return body;
};

export const buildHeaders = (apiKey) => ({
  Authorization: `Bearer ${apiKey}`,
  Accept: "application/json",
  "Content-Type": "application/json",
});

export const buildSearchUrl = (query, page, timeFilter, context) => {
  // La requête est entièrement portée par le corps du POST
  return API_URL;
};
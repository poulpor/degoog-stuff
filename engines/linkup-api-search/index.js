import { SETTINGS_SCHEMA } from "./settings.js";
import { buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { fetchBalance } from "./balance.js";
import {
  API_URL,
  DEFAULT_DEPTH,
  DEFAULT_MAX_RESULTS,
  DEPTH_COST_USD,
  isDepthAllowed,
  isPageInRange,
} from "./const/search.js";

export default class LinkupApiSearchEngine {
  isClientExposed = false;
  name = "linkup";
  bangShortcut = "linkup";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  depth = DEFAULT_DEPTH;
  maxResults = DEFAULT_MAX_RESULTS;
  includeImages = false;

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.depth = isDepthAllowed(settings.depth)
      ? settings.depth
      : DEFAULT_DEPTH;
    this.maxResults = Number(settings.maxResults) || DEFAULT_MAX_RESULTS;
    this.includeImages = settings.includeImages === true;
  }

  routes = [
    {
      method: "get",
      path: "/balance",
      handler: async () => {
        if (!this.apiKey) {
          return Response.json(
            { error: "API key is not configured." },
            { status: 503 }
          );
        }

        let result;

        try {
          result = await fetchBalance({ apiKey: this.apiKey });
        } catch {
          return Response.json(
            { error: "Unable to reach the Linkup balance API." },
            { status: 502 }
          );
        }

        if (result.error) {
          return Response.json(
            { error: result.error },
            { status: result.status ?? 502 }
          );
        }

        const costPerSearch = DEPTH_COST_USD[this.depth] ?? 0.005;
        const balance = result.balance;

        return Response.json({
          balance,
          unit: "usd",
          depth: this.depth,
          costPerSearchUsd: costPerSearch,
          estimatedSearches:
            Number.isFinite(balance) && costPerSearch > 0
              ? Math.floor(balance / costPerSearch)
              : null,
          source: "linkup-credits-balance",
        });
      },
    },
  ];

  async executeSearch(query, page = 1, timeFilter, context, options = {}) {
    if (!this.apiKey || !query?.trim()) return [];

    if (!isPageInRange(page)) return [];

    const doFetch = context?.fetch ?? fetch;
    const body = buildSearchBody(query, this.maxResults, timeFilter, {
      ...options,
      depth: this.depth,
      includeImages: this.includeImages,
    });

    try {
      const response = await doFetch(API_URL, {
        method: "POST",
        headers: buildHeaders(this.apiKey),
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Clé API Linkup invalide (HTTP 401)");
        }
        if (response.status === 402) {
          throw new Error("Crédits Linkup insuffisants (HTTP 402)");
        }
        if (response.status === 429) {
          throw new Error("Limite de requêtes Linkup atteinte (HTTP 429)");
        }
        throw new Error("Erreur API Linkup : HTTP " + response.status);
      }

      context?.sentinel?.(response, this.name);
      return parseResults(await response.json(), this.name);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}

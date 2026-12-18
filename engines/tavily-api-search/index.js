import { SETTINGS_SCHEMA } from "./settings.js";
import { SEARCH_URL, buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { fetchUsage } from "./usage.js";
import {
  DEPTH_CREDITS,
  isCountryAllowed,
  isPageInRange,
} from "./const/search.js";

export default class TavilyApiSearchEngine {
  isClientExposed = false;
  name = "Tavily Search";
  bangShortcut = "tavily";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  depth = "basic";
  country = "";
  includeImages = false;
  safeSearch = false;
  filterByDate = false;
  language = "";

  // Local counters, used to verify billing when the usage API lags.
  sessionCreditsUsed = 0;
  sessionSearches = 0;

  routes = [
    {
      method: "get",
      path: "/credits",
      handler: async () => {
        if (!this.apiKey) {
          return Response.json(
            { error: "API key is not configured." },
            { status: 503 }
          );
        }

        let usage;

        try {
          usage = await fetchUsage({ apiKey: this.apiKey });
        } catch {
          return Response.json(
            { error: "Unable to reach the Tavily usage API." },
            { status: 502 }
          );
        }

        if (usage.error) {
          return Response.json(
            { error: usage.error },
            { status: usage.status ?? 502 }
          );
        }

        return Response.json({
          ...usage,
          sessionCreditsUsed: this.sessionCreditsUsed,
          sessionSearches: this.sessionSearches,
          source: "tavily-usage",
        });
      },
    },
  ];

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.depth = DEPTH_CREDITS[settings.depth] ? settings.depth : "basic";
    this.country = isCountryAllowed(settings.country) ? settings.country : "";
    this.includeImages = settings.includeImages === true;
    this.safeSearch = settings.safeSearch === true;
    this.filterByDate = settings.filterByDate === true;
    this.language = settings.language?.trim() || "";
  }

  async executeSearch(query, page = 1, timeFilter, context) {
    if (!this.apiKey || !query?.trim()) return [];

    if (!isPageInRange(page)) return [];

    const doFetch = context?.fetch ?? fetch;

    const body = buildSearchBody(query, timeFilter, {
      depth: this.depth,
      country: this.country,
      includeImages: this.includeImages,
      safeSearch: this.safeSearch,
      filterByDate: this.filterByDate,
      language: this.language,
    });

    try {
      const response = await doFetch(SEARCH_URL, {
        method: "POST",
        headers: buildHeaders(this.apiKey),
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Invalid Tavily API key (HTTP 401)");
        }
        if (response.status === 432) {
          throw new Error("Tavily plan credit limit reached (HTTP 432)");
        }
        if (response.status === 433) {
          throw new Error("Tavily pay-as-you-go limit reached (HTTP 433)");
        }
        if (response.status === 434) {
          throw new Error("Tavily live fetch capacity exceeded (HTTP 434)");
        }
        if (response.status === 429) {
          throw new Error("Tavily rate limit reached (HTTP 429)");
        }
        throw new Error("Tavily API error: HTTP " + response.status);
      }

      const data = await response.json();

      // Credits billed for this specific search, returned because
      // include_usage is set in the request body.
      const credits = Number(data?.usage?.credits);
      if (Number.isFinite(credits)) {
        this.sessionCreditsUsed += credits;
        this.sessionSearches += 1;
      }

      context?.sentinel?.(response, this.name);
      return parseResults(data, this.name);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}

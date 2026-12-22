import { SETTINGS_SCHEMA } from "./settings.js";
import { buildHeaders, buildSearchBody, buildSearchUrl } from "./request.js";
import { parseResults } from "./parse.js";
import { getSnapshot, recordUsage } from "./counter.js";
import { fetchBalance } from "./balance.js";
import {
  DEFAULT_MAX_RESULTS,
  DEFAULT_MODE,
  DEFAULT_SNIPPET_CHARS,
  MODES,
} from "./const/search.js";

export default class ParallelApiSearchEngine {
  isClientExposed = false;
  name = "Parallel";
  bangShortcut = "parallel";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  clientId = "";
  refreshToken = "";
  mode = DEFAULT_MODE;
  maxResults = DEFAULT_MAX_RESULTS;
  snippetChars = DEFAULT_SNIPPET_CHARS;

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.clientId = String(settings.clientId ?? "").trim();
    this.refreshToken = String(settings.refreshToken ?? "").trim();
    this.mode = MODES.includes(settings.mode) ? settings.mode : DEFAULT_MODE;
    this.maxResults = Number(settings.maxResults) || DEFAULT_MAX_RESULTS;
    this.snippetChars = Number(settings.snippetChars) || DEFAULT_SNIPPET_CHARS;
  }

  routes = [
    {
      method: "get",
      path: "/creditsRemaining",
      handler: async () => {
        const counter = {
          ...getSnapshot(),
          source: "local-counter",
          note: "Searches made through this plugin only. Check your balance on platform.parallel.ai.",
        };
        if (!this.clientId || !this.refreshToken) return Response.json(counter);

        try {
          const balance = await fetchBalance(this.clientId, this.refreshToken);
          return Response.json({ ...counter, ...balance, source: "parallel-balance" });
        } catch (e) {
          return Response.json({ ...counter, error: e?.message || "Balance unavailable." });
        }
      },
    },
  ];

  async executeSearch(query, page = 1, timeFilter, context) {
    if (!this.apiKey || !query?.trim()) return [];

    // Pas de pagination dans l'API : une seule page.
    if ((Number(page) || 1) > 1) return [];

    const doFetch = context?.fetch ?? fetch;

    try {
      const response = await doFetch(buildSearchUrl(), {
        method: "POST",
        headers: buildHeaders(this.apiKey),
        body: JSON.stringify(
          buildSearchBody(query, timeFilter, context, {
            mode: this.mode,
            maxResults: this.maxResults,
          })
        ),
      });

      context?.sentinel?.(response, this.name);

      if (!response.ok) return [];

      const data = await response.json();
      recordUsage(data?.usage);

      return parseResults(data, this.name, this.snippetChars);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}
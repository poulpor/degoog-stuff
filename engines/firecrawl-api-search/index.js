import { SETTINGS_SCHEMA } from "./settings.js";
import { SEARCH_URL, buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { fetchCredits } from "./credits.js";
import { isCountryCode, isPageInRange } from "./const/search.js";

export default class FirecrawlApiSearchEngine {
  isClientExposed = false;
  name = "Firecrawl Search";
  bangShortcut = "firecrawl";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  safeSearch = false;
  country = "";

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

        let credits;

        try {
          credits = await fetchCredits({ apiKey: this.apiKey });
        } catch {
          return Response.json(
            { error: "Unable to reach the Firecrawl credits API." },
            { status: 502 }
          );
        }

        if (credits.error) {
          return Response.json(
            { error: credits.error },
            { status: credits.status ?? 502 }
          );
        }

        return Response.json({
          remainingCredits: credits.remainingCredits,
          planCredits: credits.planCredits,
          usedCredits: credits.usedCredits,
          estimatedSearches: credits.estimatedSearches,
          creditsPerSearch: credits.creditsPerSearch,
          billingPeriodStart: credits.billingPeriodStart,
          billingPeriodEnd: credits.billingPeriodEnd,
          daysRemaining: credits.daysRemaining,
          source: "firecrawl-team-credit-usage",
        });
      },
    },
  ];

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.safeSearch = settings.safeSearch === true;
    this.country = isCountryCode(settings.country) ? settings.country : "";
  }

  async executeSearch(query, page = 1, timeFilter, context) {
    if (!this.apiKey || !query?.trim()) return [];

    if (!isPageInRange(page)) return [];

    const doFetch = context?.fetch ?? fetch;

    const body = buildSearchBody(query, timeFilter, {
      safeSearch: this.safeSearch,
      country: isCountryCode(context?.region) ? context.region : this.country,
    });

    try {
      const response = await doFetch(SEARCH_URL, {
        method: "POST",
        headers: buildHeaders(this.apiKey),
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Clé API Firecrawl invalide ou refusée (HTTP " + response.status + ")"
          );
        }
        if (response.status === 402) {
          throw new Error("Crédits Firecrawl insuffisants (HTTP 402)");
        }
        if (response.status === 408) {
          throw new Error("Recherche Firecrawl expirée (HTTP 408)");
        }
        if (response.status === 429) {
          throw new Error("Limite de requêtes Firecrawl atteinte (HTTP 429)");
        }
        throw new Error("Erreur API Firecrawl : HTTP " + response.status);
      }

      context?.sentinel?.(response, this.name);
      return parseResults(await response.json(), this.name);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}
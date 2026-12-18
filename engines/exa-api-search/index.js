import { SETTINGS_SCHEMA } from "./settings.js";
import { SEARCH_URL, buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { fetchCredits } from "./credits.js";
import { isCountryCode, isPageInRange } from "./const/search.js";

export default class ExaApiSearchEngine {
  isClientExposed = false;
  name = "Exa";
  bangShortcut = "exa";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  type = "auto";
  moderation = false;
  country = "";
  serviceKey = "";

  routes = [
    {
      method: "get",
      path: "/credits",
      handler: async () => {
        if (!this.serviceKey) {
          return Response.json(
            { error: "Service key is not configured." },
            { status: 503 }
          );
        }

        let credits;

        try {
          credits = await fetchCredits({ serviceKey: this.serviceKey });
        } catch {
          return Response.json(
            { error: "Unable to reach the Exa Team Management API." },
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
          ...credits,
          source: "exa-team-management-credits",
        });
      },
    },
  ];

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.type = settings.type === "lite" ? "lite" : "auto";
    this.moderation = settings.moderation === true;
    this.country = isCountryCode(settings.country) ? settings.country : "";
    this.serviceKey = settings.serviceKey || "";
  }

  async executeSearch(query, page = 1, timeFilter, context) {
    if (!this.apiKey || !query?.trim()) return [];

    if (!isPageInRange(page)) return [];

    const doFetch = context?.fetch ?? fetch;

    const body = buildSearchBody(query, timeFilter, {
      type: this.type,
      moderation: this.moderation,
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
            "Clé API Exa invalide ou refusée (HTTP " + response.status + ")"
          );
        }
        if (response.status === 402) {
          throw new Error("Crédits Exa insuffisants (HTTP 402)");
        }
        if (response.status === 429) {
          throw new Error("Limite de requêtes Exa atteinte (HTTP 429)");
        }
        throw new Error("Erreur API Exa : HTTP " + response.status);
      }

      context?.sentinel?.(response, this.name);
      return parseResults(await response.json(), this.name);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}
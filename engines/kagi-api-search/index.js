import { SETTINGS_SCHEMA } from "./settings.js";
import { SEARCH_URL, buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { isPageInRange, isRegionCode } from "./const/search.js";

export default class KagiApiSearchEngine {
  isClientExposed = false;
  name = "Kagi";
  bangShortcut = "kagi";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  safeSearch = false;
  region = "";
  lensId = "";

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.safeSearch = settings.safeSearch === true;
    this.region = isRegionCode(settings.region) ? settings.region : "";
    this.lensId = settings.lensId?.trim() || "";
  }

  async executeSearch(query, page = 1, timeFilter, context) {
    if (!this.apiKey || !query?.trim()) return [];

    if (!isPageInRange(page)) return [];

    const doFetch = context?.fetch ?? fetch;

    const body = buildSearchBody(query, page, timeFilter, {
      safeSearch: this.safeSearch,
      region: isRegionCode(context?.region) ? context.region : this.region,
      lensId: this.lensId,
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
            "Invalid or refused Kagi API key (HTTP " + response.status + ")"
          );
        }
        if (response.status === 400) {
          throw new Error("Invalid Kagi request (HTTP 400)");
        }
        if (response.status === 429) {
          throw new Error("Kagi rate limit reached (HTTP 429)");
        }
        throw new Error("Kagi API error : HTTP " + response.status);
      }

      context?.sentinel?.(response, this.name);
      return parseResults(await response.json(), this.name);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}
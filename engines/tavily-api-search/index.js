import { SETTINGS_SCHEMA } from "./settings.js";
import { SEARCH_URL, buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { fetchUsage } from "./usage.js";
import {
  DEPTH_CREDITS,
  MAX_PAGE,
  MAX_QUERY_LENGTH,
  isCountryAllowed,
  isPageInRange,
} from "./const/search.js";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRY_ALIASES = {
  czechia: "czech republic",
  türkiye: "turkey",
  "cabo verde": "cape verde",
};

// Code ISO de la région de recherche -> nom anglais attendu par Tavily.
const countryFromRegion = (region) => {
  if (!/^[A-Za-z]{2}$/.test(region ?? "")) return "";
  try {
    const name = regionNames.of(region.toUpperCase())?.toLowerCase() ?? "";
    const candidate = COUNTRY_ALIASES[name] ?? name;
    return candidate && isCountryAllowed(candidate) ? candidate : "";
  } catch {
    return "";
  }
};

const failure = (context, status, message, httpStatus) =>
  context?.engineError?.(status, message, { engine: "Tavily", httpStatus }) ??
  Object.assign(new Error(message), { status, httpStatus });

const statusFor = (httpStatus) => {
  if (httpStatus === 429) return "rate_limited";
  if (httpStatus === 434 || httpStatus >= 500) return "network";
  if (httpStatus === 400 || httpStatus === 422) return "parse_error";
  return "blocked";
};

const messageFor = (httpStatus) => {
  if (httpStatus === 401) return "Tavily rejected the API key";
  if (httpStatus === 432) return "Tavily plan credit limit reached";
  if (httpStatus === 433) return "Tavily pay-as-you-go limit reached";
  if (httpStatus === 434) return "Tavily live fetch capacity exceeded";
  if (httpStatus === 429) return "Tavily rate limit reached";
  return `Tavily returned HTTP ${httpStatus}`;
};

const detailOf = async (response) => {
  try {
    const error = (await response.clone().json())?.detail?.error;
    return typeof error === "string" ? error.slice(0, 200) : "";
  } catch {
    return "";
  }
};

const capQuery = (query) =>
  Array.from(String(query ?? "").trim()).slice(0, MAX_QUERY_LENGTH).join("").trim();

export default class TavilyApiSearchEngine {
  isClientExposed = false;
  name = "Tavily";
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
    const isOn = (value) => value === true || value === "true";

    this.apiKey = settings.apiKey || "";
    this.depth = DEPTH_CREDITS[settings.depth] ? settings.depth : "basic";
    this.country = isCountryAllowed(settings.country)
      ? String(settings.country).trim().toLowerCase()
      : "";
    this.includeImages = isOn(settings.includeImages);
    this.safeSearch = isOn(settings.safeSearch);
    this.filterByDate = isOn(settings.filterByDate);
    this.language = settings.language?.trim() || "";
  }

  async executeSearch(query, page = 1, timeFilter, context) {
    const q = capQuery(query);
    if (!q || !this.apiKey) return [];

    context?.pagination?.({ total: MAX_PAGE });
    if (!isPageInRange(page)) return [];

    const body = buildSearchBody(q, timeFilter, {
      depth: this.depth,
      country: countryFromRegion(context?.region) || this.country,
      includeImages: this.includeImages,
      safeSearch: this.safeSearch,
      filterByDate: this.filterByDate,
      language: this.language,
    });

    const signal = context?.signal;
    signal?.throwIfAborted();

    const response = await (context?.fetch ?? fetch)(SEARCH_URL, {
      method: "POST",
      headers: buildHeaders(this.apiKey),
      body: JSON.stringify(body),
      ...(signal ? { signal } : {}),
    });

    signal?.throwIfAborted();
    context?.sentinel?.(response, this.name);

    if (!response.ok) {
      let message = messageFor(response.status);
      if (response.status === 400) {
        const detail = await detailOf(response);
        if (detail) message = `Tavily rejected the request: ${detail}`;
      }
      throw failure(context, statusFor(response.status), message, response.status);
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      signal?.throwIfAborted();
      if (error?.name !== "SyntaxError") throw error;
      throw failure(context, "parse_error", "Tavily returned invalid JSON", response.status);
    }

    // Crédits facturés pour cette recherche (include_usage est actif).
    const credits = Number(data?.usage?.credits);
    if (Number.isFinite(credits)) {
      this.sessionCreditsUsed += credits;
      this.sessionSearches += 1;
    }

    const rows = data?.results;
    if (!Array.isArray(rows)) {
      throw failure(
        context,
        "parse_error",
        "Tavily returned an unexpected search response",
        response.status
      );
    }

    const results = parseResults(data, this.name);

    if (!results.length && rows.length) {
      throw failure(
        context,
        "parse_error",
        "Tavily returned no usable web results",
        response.status
      );
    }

    return results;
  }
}

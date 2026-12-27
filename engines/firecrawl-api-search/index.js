import { SETTINGS_SCHEMA } from "./settings.js";
import {
  SEARCH_URL,
  buildHeaders,
  buildSearchBody,
  parseDomainList,
} from "./request.js";
import { extractWebResults, parseResults } from "./parse.js";
import { fetchCredits } from "./credits.js";
import {
  MAX_LOCATION_LENGTH,
  MAX_PAGE,
  MAX_QUERY_LENGTH,
  isCountryCode,
  isPageInRange,
} from "./const/search.js";

const failure = (context, status, message, httpStatus) =>
  context?.engineError?.(status, message, { engine: "Firecrawl", httpStatus }) ??
  Object.assign(new Error(message), { status, httpStatus });

const statusFor = (httpStatus) => {
  if (httpStatus === 429) return "rate_limited";
  if (httpStatus === 408 || httpStatus >= 500) return "network";
  if (httpStatus === 400) return "parse_error";
  return "blocked";
};

const messageFor = (httpStatus) => {
  if (httpStatus === 401 || httpStatus === 403) return "Firecrawl rejected the API key";
  if (httpStatus === 402) return "Firecrawl credits exhausted";
  if (httpStatus === 408) return "Firecrawl search timed out";
  if (httpStatus === 429) return "Firecrawl rate limit reached";
  return `Firecrawl returned HTTP ${httpStatus}`;
};

const capQuery = (query) =>
  Array.from(String(query ?? "").trim()).slice(0, MAX_QUERY_LENGTH).join("").trim();

export default class FirecrawlApiSearchEngine {
  isClientExposed = false;
  name = "Firecrawl";
  bangShortcut = "firecrawl";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  safeSearch = false;
  country = "";
  location = "";
  includeDomains = [];
  excludeDomains = [];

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
    this.safeSearch =
      settings.safeSearch === true || settings.safeSearch === "true";
    this.country = isCountryCode(settings.country) ? settings.country : "";
    this.location = String(settings.location ?? "")
      .trim()
      .slice(0, MAX_LOCATION_LENGTH);
    this.includeDomains = parseDomainList(settings.includeDomains);
    this.excludeDomains = parseDomainList(settings.excludeDomains);
  }

  async executeSearch(query, page = 1, timeFilter, context, options = {}) {
    const q = capQuery(query);
    if (!q || !this.apiKey) return [];

    context?.pagination?.({ total: MAX_PAGE });
    if (!isPageInRange(page)) return [];

    const regionCountry = isCountryCode(context?.region)
      ? context.region.toUpperCase()
      : "";
    const configuredCountry = this.country.toUpperCase();
    const useLocation = !regionCountry || regionCountry === configuredCountry;

    const body = buildSearchBody(q, timeFilter, {
      safeSearch: this.safeSearch,
      country: regionCountry || this.country,
      location: useLocation ? this.location : "",
      includeDomains: options?.includeDomains ?? this.includeDomains,
      excludeDomains: options?.excludeDomains ?? this.excludeDomains,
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
      throw failure(
        context,
        statusFor(response.status),
        messageFor(response.status),
        response.status
      );
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      signal?.throwIfAborted();
      if (error?.name !== "SyntaxError") throw error;
      throw failure(context, "parse_error", "Firecrawl returned invalid JSON", response.status);
    }

    if (data?.success === false) {
      throw failure(
        context,
        "parse_error",
        `Firecrawl error: ${String(data?.error ?? "unknown")}`,
        response.status
      );
    }

    const rows = extractWebResults(data);
    if (!rows) {
      throw failure(
        context,
        "parse_error",
        "Firecrawl returned an unexpected search response",
        response.status
      );
    }

    const results = parseResults(data, this.name);

    if (!results.length && rows.length) {
      throw failure(
        context,
        "parse_error",
        "Firecrawl returned no usable web results",
        response.status
      );
    }

    return results;
  }
}

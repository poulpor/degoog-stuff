import { SETTINGS_SCHEMA } from "./settings.js";
import { buildHeaders, buildSearchUrl } from "./request.js";
import { parseResults } from "./parse.js";
import {
  DEFAULT_MARKET,
  DEFAULT_SAFESEARCH,
  MAX_PAGE,
  PAGE_SIZE,
  SAFESEARCH_VALUES,
} from "./const/search.js";
import { currentMonthPeriod, fetchUsage, validatePeriod } from "./usage.js";

const DEFAULT_MONTHLY_CREDITS = 2000;

const failure = (context, status, message, httpStatus) =>
  context?.engineError?.(status, message, { engine: "Staan", httpStatus }) ??
  Object.assign(new Error(message), { status, httpStatus });

const statusFor = (httpStatus) => {
  if (httpStatus === 429) return "rate_limited";
  if (httpStatus >= 500) return "network";
  if (httpStatus === 400) return "parse_error";
  return "blocked";
};

const messageFor = (httpStatus) => {
  if (httpStatus === 429) return "Staan rate or monthly quota limit reached";
  if (httpStatus === 401 || httpStatus === 403) return "Staan rejected the API key";
  return `Staan returned HTTP ${httpStatus}`;
};

export default class StaanApiSearchEngine {
  isClientExposed = false;
  name = "Staan Search";
  bangShortcut = "staan";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  market = DEFAULT_MARKET;
  safesearch = DEFAULT_SAFESEARCH;
  consoleApiKey = "";
  monthlyCredits = DEFAULT_MONTHLY_CREDITS;
  periodStart = "";
  periodEnd = "";

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.market = settings.market || DEFAULT_MARKET;
    this.safesearch = SAFESEARCH_VALUES.includes(settings.safesearch)
      ? settings.safesearch
      : DEFAULT_SAFESEARCH;
    this.consoleApiKey = settings.consoleApiKey || "";
    this.monthlyCredits =
      Number(settings.monthlyCredits) || DEFAULT_MONTHLY_CREDITS;
    this.periodStart = settings.periodStart || "";
    this.periodEnd = settings.periodEnd || "";
  }

  routes = [
    {
      method: "get",
      path: "/creditsRemaining",
      handler: async () => {
        if (!this.consoleApiKey) {
          return Response.json(
            { error: "Console API key is not configured." },
            { status: 503 }
          );
        }

        const hasStart = Boolean(this.periodStart?.trim());
        const hasEnd = Boolean(this.periodEnd?.trim());

        if (hasStart !== hasEnd) {
          return Response.json(
            {
              error:
                "Set both period dates, or leave both empty for the current month.",
            },
            { status: 400 }
          );
        }

        const customPeriod = hasStart && hasEnd;
        const { from, to } = customPeriod
          ? { from: this.periodStart.trim(), to: this.periodEnd.trim() }
          : currentMonthPeriod();

        const period = validatePeriod(from, to);

        if (!period.ok) {
          return Response.json({ error: period.error }, { status: 400 });
        }

        let usage;

        try {
          usage = await fetchUsage({
            consoleKey: this.consoleApiKey,
            from,
            to,
          });
        } catch {
          return Response.json(
            { error: "Unable to reach the staan usage API." },
            { status: 502 }
          );
        }

        if (usage.error) {
          return Response.json(
            { error: usage.error },
            { status: usage.status ?? 502 }
          );
        }

        const limit = this.monthlyCredits;
        const used = usage.webSearch;
        const remaining = Math.max(limit - used, 0);

        return Response.json({
          periodStart: usage.from,
          periodEnd: usage.to,
          periodMode: customPeriod ? "custom" : "current-month",
          total: limit,
          used,
          remaining,
          percentUsed: Math.min(Math.round((used / limit) * 100), 100),
          overLimit: used > limit,
          webSearchForAi: usage.webSearchForAi,
          billedTotal: usage.billedTotal,
          keys: usage.keys,
          source: "staan-usage-api",
          dataThrough: "previous day",
        });
      },
    },
  ];

  async executeSearch(query, page = 1, timeFilter, context) {
    console.log("staan pagination:", typeof context?.pagination);

    const q = String(query ?? "").trim();
    if (!q || !this.apiKey) return [];

    const pageNumber =
      Number.isSafeInteger(Number(page)) && Number(page) > 0 ? Number(page) : 1;

    if (pageNumber > MAX_PAGE) {
      context?.pagination?.({ total: MAX_PAGE });
      return [];
    }

    const url = buildSearchUrl(q, pageNumber, context, {
      market: this.market,
      safesearch: this.safesearch,
    });

    const signal = context?.signal;
    signal?.throwIfAborted();

    const response = await (context?.fetch ?? fetch)(url, {
      headers: buildHeaders(this.apiKey),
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
      throw failure(context, "parse_error", "Staan returned invalid JSON", response.status);
    }

    const rows = data?.web?.results;
    if (!Array.isArray(rows) || data?.error) {
      throw failure(
        context,
        "parse_error",
        "Staan returned an unexpected search response",
        response.status
      );
    }

    const results = parseResults(rows, this.name);

    if (rows.length && !results.length) {
      throw failure(
        context,
        "parse_error",
        "Staan returned no usable web results",
        response.status
      );
    }

    const total =
      pageNumber < MAX_PAGE && rows.length === PAGE_SIZE
        ? pageNumber + 1
        : pageNumber;
    context?.pagination?.({ total });

    return results;
  }
}

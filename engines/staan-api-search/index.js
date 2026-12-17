import { SETTINGS_SCHEMA } from "./settings.js";
import { buildHeaders, buildSearchBody, buildSearchUrl } from "./request.js";
import { parseResults } from "./parse.js";
import { DEFAULT_MARKET, isPageInRange } from "./const/search.js";
import { currentMonthPeriod, fetchUsage, validatePeriod } from "./usage.js";

const DEFAULT_MONTHLY_CREDITS = 2000;

export default class StaanApiSearchEngine {
  isClientExposed = false;
  name = "Staan Search";
  bangShortcut = "staan";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  market = DEFAULT_MARKET;
  consoleApiKey = "";
  monthlyCredits = DEFAULT_MONTHLY_CREDITS;
  periodStart = "";
  periodEnd = "";

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.market = settings.market || DEFAULT_MARKET;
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

  async executeSearch(query, page = 1, timeFilter, context, options = {}) {
    if (!this.apiKey) return [];

    if (!isPageInRange(page)) return [];

    const doFetch = context?.fetch ?? fetch;
    const url = buildSearchUrl(query, page, timeFilter, context);
    const body = buildSearchBody(query, page, timeFilter, context, {
      ...options,
      market: this.market,
    });

    try {
      const response = await doFetch(url, {
        method: "POST",
        headers: buildHeaders(this.apiKey),
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Clé API Staan invalide ou refusée (HTTP " + response.status + ")"
          );
        }
        throw new Error("Erreur API Staan : HTTP " + response.status);
      }

      context?.sentinel?.(response, this.name);
      return parseResults(await response.json(), this.name);
    } catch (e) {
      if (e?.name === "SentinelBreach") throw e;
      return [];
    }
  }
}

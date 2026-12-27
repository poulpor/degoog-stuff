import { SETTINGS_SCHEMA } from "./settings.js";
import { buildHeaders, buildSearchBody } from "./request.js";
import { parseResults } from "./parse.js";
import { fetchBalance } from "./balance.js";
import {
  API_URL,
  DEFAULT_DEPTH,
  DEFAULT_MAX_RESULTS,
  DEPTH_COST_USD,
  MAX_PAGE,
  isDepthAllowed,
  isPageInRange,
} from "./const/search.js";

const failure = (context, status, message, httpStatus) =>
  context?.engineError?.(status, message, { engine: "Linkup", httpStatus }) ??
  Object.assign(new Error(message), { status, httpStatus });

const statusFor = (httpStatus) => {
  if (httpStatus === 429) return "rate_limited";
  if (httpStatus >= 500) return "network";
  if (httpStatus === 400) return "parse_error";
  return "blocked";
};

const messageFor = (httpStatus) => {
  if (httpStatus === 401) return "Linkup rejected the API key";
  if (httpStatus === 402) return "Linkup credits exhausted";
  if (httpStatus === 429) return "Linkup rate limit reached";
  return `Linkup returned HTTP ${httpStatus}`;
};

export default class LinkupApiSearchEngine {
  isClientExposed = false;
  name = "linkup";
  bangShortcut = "linkup";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  depth = DEFAULT_DEPTH;
  maxResults = DEFAULT_MAX_RESULTS;

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.depth = isDepthAllowed(settings.depth)
      ? settings.depth
      : DEFAULT_DEPTH;
    this.maxResults = Number(settings.maxResults) || DEFAULT_MAX_RESULTS;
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
    const q = String(query ?? "").trim();
    if (!q || !this.apiKey) return [];

    context?.pagination?.({ total: MAX_PAGE });
    if (!isPageInRange(page)) return [];

    const body = buildSearchBody(q, this.maxResults, timeFilter, {
      ...options,
      depth: this.depth,
    });

    const signal = context?.signal;
    signal?.throwIfAborted();

    const response = await (context?.fetch ?? fetch)(API_URL, {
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
      throw failure(context, "parse_error", "Linkup returned invalid JSON", response.status);
    }

    const rows = data?.results;
    if (!Array.isArray(rows)) {
      throw failure(
        context,
        "parse_error",
        "Linkup returned an unexpected search response",
        response.status
      );
    }

    const results = parseResults(data, this.name);

    if (!results.length && rows.some((item) => item?.type !== "image")) {
      throw failure(
        context,
        "parse_error",
        "Linkup returned no usable web results",
        response.status
      );
    }

    return results;
  }
}

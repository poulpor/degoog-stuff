import { SETTINGS_SCHEMA } from "./settings.js";
import { buildHeaders, buildSearchBody, buildSearchUrl } from "./request.js";
import { parseResults } from "./parse.js";
import { getSnapshot, recordUsage } from "./counter.js";
import { fetchBalance } from "./balance.js";
import {
  DEFAULT_MAX_RESULTS,
  DEFAULT_MODE,
  DEFAULT_SNIPPET_CHARS,
  MAX_PAGE,
  MAX_QUERY_LENGTH,
  MODES,
  isPageInRange,
} from "./const/search.js";

const failure = (context, status, message, httpStatus) =>
  context?.engineError?.(status, message, { engine: "Parallel", httpStatus }) ??
  Object.assign(new Error(message), { status, httpStatus });

const statusFor = (httpStatus) => {
  if (httpStatus === 429) return "rate_limited";
  if (httpStatus === 408 || httpStatus >= 500) return "network";
  if (httpStatus === 400 || httpStatus === 422) return "parse_error";
  return "blocked";
};

const messageFor = (httpStatus) => {
  if (httpStatus === 401 || httpStatus === 403) return "Parallel rejected the API key";
  if (httpStatus === 402) return "Parallel credits exhausted";
  if (httpStatus === 429) return "Parallel rate limit reached";
  if (httpStatus === 422) return "Parallel rejected the request (HTTP 422)";
  return `Parallel returned HTTP ${httpStatus}`;
};

const capQuery = (query) =>
  Array.from(String(query ?? "").trim()).slice(0, MAX_QUERY_LENGTH).join("").trim();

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
    const q = capQuery(query);
    if (!q || !this.apiKey) return [];

    context?.pagination?.({ total: MAX_PAGE });
    if (!isPageInRange(page)) return [];

    const signal = context?.signal;
    signal?.throwIfAborted();

    const response = await (context?.fetch ?? fetch)(buildSearchUrl(), {
      method: "POST",
      headers: buildHeaders(this.apiKey),
      body: JSON.stringify(
        buildSearchBody(q, timeFilter, context, {
          mode: this.mode,
          maxResults: this.maxResults,
        })
      ),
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
      throw failure(context, "parse_error", "Parallel returned invalid JSON", response.status);
    }

    recordUsage(data?.usage);

    const rows = data?.results;
    if (!Array.isArray(rows)) {
      throw failure(
        context,
        "parse_error",
        "Parallel returned an unexpected search response",
        response.status
      );
    }

    const results = parseResults(data, this.name, this.snippetChars);

    if (!results.length && rows.length) {
      throw failure(
        context,
        "parse_error",
        "Parallel returned no usable web results",
        response.status
      );
    }

    return results;
  }
}

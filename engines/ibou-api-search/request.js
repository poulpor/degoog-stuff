export const API_URL = "https://platform.ibou.com/api/v1";

export const MAX_RESULTS = 20;

const DATE_FILTER_MAP = {
  day: "date:" + formatDate(-1),
  week: "date:" + formatDate(-7),
  month: "date:" + formatDate(-30),
  year: "date:" + formatDate(-365),
};

function formatDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() + daysAgo);
  return date.toISOString().slice(0, 10);
}

export const buildRequestBody = (query, timeFilter, maxResults) => {
  let finalQuery = query;

  if (timeFilter && DATE_FILTER_MAP[timeFilter]) {
    finalQuery = `${query} ${DATE_FILTER_MAP[timeFilter]}`;
  }

  return {
    query: finalQuery,
    max_results: Math.min(Math.max(Number(maxResults) || 10, 1), MAX_RESULTS),
  };
};

export const buildRequest = (apiKey, detail, query, timeFilter, maxResults) => ({
  url: `${API_URL}/${detail === "passage" ? "passage" : "results"}`,
  options: {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey,
    },
    body: JSON.stringify(buildRequestBody(query, timeFilter, maxResults)),
  },
});
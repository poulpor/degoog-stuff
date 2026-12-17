export const API_URL = "https://platform.ibou.com/api/v1";

export const MAX_RESULTS = 20;

const DATE_FILTER_DAYS = { day: 1, week: 7, month: 30, year: 365 };

function formatDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() + daysAgo);
  return date.toISOString().slice(0, 10);
}

const buildDateFilter = (days) => `date:${formatDate(-days)}`;

export const buildRequestBody = (query, timeFilter, maxResults) => {
  let finalQuery = query;

  if (timeFilter && DATE_FILTER_DAYS[timeFilter]) {
    finalQuery = `${query} ${buildDateFilter(DATE_FILTER_DAYS[timeFilter])}`;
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

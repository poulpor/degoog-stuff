// Parser des réponses de /v2/search de Firecrawl.
// Selon la version de l'API et les options, les résultats web arrivent
// soit à la racine ({ web: [...] }), soit sous data ({ data: { web: [...] } }).
const extractWebResults = (payload) => {
  if (Array.isArray(payload?.data?.web)) return payload.data.web;
  if (Array.isArray(payload?.web)) return payload.web;
  return [];
};

export const parseResults = (data, source) => {
  const results = extractWebResults(data);

  return results
    .filter((item) => item?.url)
    .map((item) => ({
      title: item.title ?? item.url ?? "",
      url: item.url,
      snippet: item.description ?? "",
      source,
      thumbnail: "",
      publishedDate: item.metadata?.publishedDate ?? "",
    }));
};
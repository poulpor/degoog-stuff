// Parser des réponses de l'API Web Search de Staan
// Documentation : https://docs.staan.ai/api/search
//
// Structure de réponse attendue :
// {
//   search_id: string,
//   query: { q, market, count, offset, altered_query },
//   web: { results: [{ title, url, snippet, display_url, hostname,
//                      favicon_url, thumbnail, extra_snippets,
//                      full_content, published_date }] }
// }

export const parseResults = (data, engineName) => {
  const results = data?.web?.results ?? [];
  if (!Array.isArray(results)) return [];

  return results.map((item) => ({
    title: item?.title ?? item?.url ?? "",
    url: item?.url ?? "",
    snippet: item?.snippet ?? item?.description ?? item?.content ?? "",
    source: engineName ?? "",
    thumbnail: typeof item?.thumbnail === "string" ? item.thumbnail : "",
    favicon: item?.favicon_url ?? "",
    hostname: item?.hostname ?? "",
    displayUrl: item?.display_url ?? "",
    publishedDate: item?.published_date ?? "",
  }));
};
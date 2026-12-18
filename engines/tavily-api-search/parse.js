// Tavily always returns a content field per result, so no extra
// highlights parameter is needed, unlike Exa.
export const parseResults = (data, source) => {
  const results = data?.results ?? [];
  if (!Array.isArray(results)) return [];

  return results
    .filter((item) => item?.url)
    .map((item) => {
      const image = Array.isArray(item.images) ? item.images[0] : null;

      return {
        title: item.title ?? item.url ?? "",
        url: item.url,
        snippet: item.content ?? "",
        source,
        // images[] holds objects shaped as { url, description }.
        thumbnail: image?.url ?? "",
        favicon: item.favicon ?? "",
        publishedDate: item.published_date ?? "",
      };
    });
};
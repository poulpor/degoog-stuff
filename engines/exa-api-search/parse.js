// Parser des réponses de POST /search d'Exa.
// Sans contents, les résultats n'ont ni text, ni highlights, ni summary :
// le snippet serait vide. request.js demande donc toujours highlights.
export const parseResults = (data, source) => {
  const results = data?.results ?? [];
  if (!Array.isArray(results)) return [];

  return results
    .filter((item) => item?.url)
    .map((item) => {
      const highlights = Array.isArray(item.highlights)
        ? item.highlights.filter(Boolean).join(" ")
        : "";

      return {
        title: item.title ?? item.url ?? "",
        url: item.url,
        snippet: highlights || item.summary || item.text || "",
        source,
        thumbnail: item.image ?? "",
        favicon: item.favicon ?? "",
        publishedDate: item.publishedDate ?? "",
      };
    });
};
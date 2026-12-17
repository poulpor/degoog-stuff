// Parser des réponses de l'API /v1/search de Linkup.
//
// outputType = "searchResults" renvoie :
// { results: [{ type, name, url, content, favicon, publishedAt }] }
//
// Les résultats de type "image" n'ont ni `content` ni `publishedAt` :
// ils sont filtrés, car Degoog attend une URL de page exploitable.
export const parseResults = (data, engineName) => {
  const results = data?.results ?? [];
  if (!Array.isArray(results)) return [];

  return results
    .filter((item) => item?.type !== "image" && item?.url)
    .map((item) => ({
      title: item?.name ?? item?.url ?? "",
      url: item?.url ?? "",
      snippet: item?.content ?? "",
      source: engineName ?? "",
      thumbnail: "",
      favicon: item?.favicon ?? "",
      publishedDate: item?.publishedAt ?? "",
    }));
};
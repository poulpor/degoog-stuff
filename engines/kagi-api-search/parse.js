// Parsing Kagi's /search responses.
// HTML results are in data.search[]; other types
// (image, video, news, podcast...) are ignored by this plugin.
export const parseResults = (data, source) => {
  const results = data?.data?.search ?? [];
  if (!Array.isArray(results)) return [];

  return results
    .filter((item) => item?.url)
    .map((item) => ({
      title: item.title ?? item.url ?? "",
      url: item.url,
      snippet: item.snippet ?? "",
      source,
      thumbnail: item.image?.url ?? "",
      publishedDate: item.time ?? "",
    }));
};
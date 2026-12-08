export const parseResults = (data, source) =>
  (data?.results ?? [])
    .filter((item) => item?.url)
    .map((item) => ({
      title: item.title ?? "",
      url: item.url,
      snippet: item.passage?.text || item.snippet || "",
      source,
      thumbnail: "",
    }));
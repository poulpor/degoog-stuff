const text = (value) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

const safeUrl = (value) => {
  try {
    const url = new URL(text(value));
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
};

export const parseResults = (rows, source) => {
  const seen = new Set();

  return rows.flatMap((item) => {
    const url = safeUrl(item?.url);
    const title = text(item?.title);
    if (!url || !title || seen.has(url)) return [];
    seen.add(url);

    return [
      {
        title,
        url,
        snippet: text(item?.snippet),
        source,
        thumbnail: safeUrl(item?.thumbnail),
      },
    ];
  });
};

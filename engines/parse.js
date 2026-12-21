import { DEFAULT_SNIPPET_CHARS } from "./const/search.js";

const cleanExcerpt = (text) =>
  String(text ?? "")
    .replace(/^Section Title:.*$/gm, "")
    .replace(/^Content:\s*$/gm, "")
    .replace(/\.\.\. \(content truncated\)/g, "")
    .replace(/\s+/g, " ")
    .trim();

const truncate = (text, max) =>
  text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;

export const parseResults = (data, engineName, snippetChars = DEFAULT_SNIPPET_CHARS) => {
  const results = data?.results;
  if (!Array.isArray(results)) return [];

  return results
    .filter((item) => item?.url)
    .map((item) => {
      const excerpts = Array.isArray(item.excerpts) ? item.excerpts : [];
      const snippet = truncate(cleanExcerpt(excerpts.join(" ")), snippetChars);

      return {
        title: item.title || item.url,
        url: item.url,
        snippet,
        source: engineName ?? "",
        thumbnail: "",
        publishedDate: item.publish_date ?? "",
      };
    });
};
import { DEFAULT_SNIPPET_CHARS } from "./const/search.js";

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decodeEntities = (value) =>
  value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === "#") {
      const hex = entity[1].toLowerCase() === "x";
      const code = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    return ENTITIES[entity.toLowerCase()] ?? match;
  });

const collapse = (value) =>
  typeof value === "string" ? decodeEntities(value).replace(/\s+/g, " ").trim() : "";

const cleanExcerpt = (text) =>
  collapse(
    String(text ?? "")
      .replace(/^Section Title:.*$/gm, "")
      .replace(/^Content:\s*$/gm, "")
      .replace(/\.\.\. \(content truncated\)/g, "")
  );

const truncate = (text, max) =>
  text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;

const safeUrl = (value) => {
  try {
    const url = new URL(typeof value === "string" ? value.trim() : "");
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
};

export const parseResults = (data, engineName, snippetChars = DEFAULT_SNIPPET_CHARS) => {
  const results = data?.results;
  if (!Array.isArray(results)) return [];

  const seen = new Set();

  return results.flatMap((item) => {
    const url = safeUrl(item?.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);

    const excerpts = Array.isArray(item?.excerpts) ? item.excerpts : [];

    return [
      {
        title: collapse(item?.title) || url,
        url,
        snippet: truncate(cleanExcerpt(excerpts.join(" ")), snippetChars),
        source: engineName ?? "",
        thumbnail: "",
        publishedDate: collapse(String(item?.publish_date ?? "")),
      },
    ];
  });
};

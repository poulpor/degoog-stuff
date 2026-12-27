// Parser des réponses de l'API /v1/search de Linkup (outputType = "searchResults").
// Les résultats de type "image" sont filtrés : ils n'ont pas de page source.
const MAX_SNIPPET = 350;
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

const collapse = (value) => value.replace(/\s+/g, " ").trim();

const cleanTitle = (value) =>
  typeof value === "string" ? collapse(decodeEntities(value)) : "";

const cleanSnippet = (value) => {
  if (typeof value !== "string") return "";

  const plain = collapse(
    decodeEntities(
      value
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/^\s{0,3}#{1,6}\s*/gm, "")
        .replace(/^\s*[-*]\s+/gm, "")
        .replace(/\*\*|`/g, "")
    )
  );

  if (plain.length <= MAX_SNIPPET) return plain;

  const cut = plain.slice(0, MAX_SNIPPET);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > MAX_SNIPPET * 0.6 ? cut.slice(0, lastSpace) : cut) + "…";
};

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

export const parseResults = (data, engineName) => {
  const rows = data?.results;
  if (!Array.isArray(rows)) return [];

  const seen = new Set();

  return rows.flatMap((item) => {
    if (item?.type === "image") return [];

    const url = safeUrl(item?.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);

    return [
      {
        title: cleanTitle(item?.name) || url,
        url,
        snippet: cleanSnippet(item?.content),
        source: engineName ?? "",
        thumbnail: "",
        favicon: safeUrl(item?.favicon),
        publishedDate: collapse(String(item?.publishedAt ?? "")),
      },
    ];
  });
};

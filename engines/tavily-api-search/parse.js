// Tavily renvoie toujours un champ content par résultat (jusqu'à 3 extraits
// séparés par "[...]"), donc aucun paramètre supplémentaire n'est nécessaire.
const MAX_SNIPPET = 300;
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

const clean = (value) =>
  typeof value === "string"
    ? decodeEntities(value).replace(/\s+/g, " ").trim()
    : "";

const cleanSnippet = (value) => {
  const plain = clean(
    typeof value === "string" ? value.replace(/\s*\[\.\.\.\]\s*/g, " … ") : ""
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

// "Tue, 11 Mar 2025 17:00:00 GMT" -> "2025-03-11" ; vide si illisible.
const toIsoDate = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  const time = Date.parse(value);
  return Number.isNaN(time) ? "" : new Date(time).toISOString().slice(0, 10);
};

export const parseResults = (data, source) => {
  const rows = data?.results;
  if (!Array.isArray(rows)) return [];

  const seen = new Set();

  return rows.flatMap((item) => {
    const url = safeUrl(item?.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);

    // images[] : chaînes simples, ou objets { url, description }
    // quand include_image_descriptions est actif.
    const first = Array.isArray(item?.images) ? item.images[0] : null;

    return [
      {
        title: clean(item?.title) || url,
        url,
        snippet: cleanSnippet(item?.content),
        source,
        thumbnail: safeUrl(typeof first === "string" ? first : first?.url),
        favicon: safeUrl(item?.favicon),
        publishedDate: toIsoDate(item?.published_date),
      },
    ];
  });
};

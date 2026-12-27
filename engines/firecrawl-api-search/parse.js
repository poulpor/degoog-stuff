// Parser des réponses de /v2/search de Firecrawl.
// Les résultats web arrivent soit à la racine ({ web: [...] }),
// soit sous data ({ data: { web: [...] } }).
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

const truncate = (value) => {
  if (value.length <= MAX_SNIPPET) return value;
  const cut = value.slice(0, MAX_SNIPPET);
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

// Renvoie le tableau brut, ou null si la réponse n'a pas la forme attendue.
export const extractWebResults = (payload) => {
  if (Array.isArray(payload?.data?.web)) return payload.data.web;
  if (Array.isArray(payload?.web)) return payload.web;
  return null;
};

export const parseResults = (data, source) => {
  const rows = extractWebResults(data) ?? [];
  const seen = new Set();

  return rows.flatMap((item) => {
    const url = safeUrl(item?.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);

    return [
      {
        title: clean(item?.title) || url,
        url,
        snippet: truncate(clean(item?.description)),
        source,
        thumbnail: "",
        publishedDate: clean(item?.metadata?.publishedDate),
      },
    ];
  });
};

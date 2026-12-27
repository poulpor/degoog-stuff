export const API_URL = "https://api.tavily.com/search";
// Recommandation de la documentation (best practices), pas une limite dure.
export const MAX_QUERY_LENGTH = 1500;
// Tavily has no pagination: max_results is capped at 20.
export const PAGE_SIZE = 10;
export const MAX_PAGE = 1;
export const MAX_RESULTS = 20;

export const DEFAULT_DEPTH = "basic";
export const DEPTHS = ["basic", "advanced", "fast", "ultra-fast"];

// Credit cost per search, from the Tavily documentation.
export const DEPTH_CREDITS = {
  basic: 1,
  advanced: 2,
  fast: 1,
  "ultra-fast": 1,
};

// Tavily does not go below "day" for freshness filters.
export const TIME_RANGE = {
  hour: "day",
  day: "day",
  week: "week",
  month: "month",
  year: "year",
};

// Tavily expects a full English country name, not an ISO code.
// The list starts with an empty entry: no regional boost.
export const COUNTRIES = [
  "",
  "afghanistan", "albania", "algeria", "andorra", "angola", "argentina",
  "armenia", "australia", "austria", "azerbaijan", "bahamas", "bahrain",
  "bangladesh", "barbados", "belarus", "belgium", "belize", "benin",
  "bhutan", "bolivia", "bosnia and herzegovina", "botswana", "brazil",
  "brunei", "bulgaria", "burkina faso", "burundi", "cambodia", "cameroon",
  "canada", "cape verde", "central african republic", "chad", "chile",
  "china", "colombia", "comoros", "congo", "costa rica", "croatia", "cuba",
  "cyprus", "czech republic", "denmark", "djibouti", "dominican republic",
  "ecuador", "egypt", "el salvador", "equatorial guinea", "eritrea",
  "estonia", "ethiopia", "fiji", "finland", "france", "gabon", "gambia",
  "georgia", "germany", "ghana", "greece", "guatemala", "guinea", "haiti",
  "honduras", "hungary", "iceland", "india", "indonesia", "iran", "iraq",
  "ireland", "israel", "italy", "jamaica", "japan", "jordan", "kazakhstan",
  "kenya", "kuwait", "kyrgyzstan", "latvia", "lebanon", "lesotho",
  "liberia", "libya", "liechtenstein", "lithuania", "luxembourg",
  "madagascar", "malawi", "malaysia", "maldives", "mali", "malta",
  "mauritania", "mauritius", "mexico", "moldova", "monaco", "mongolia",
  "montenegro", "morocco", "mozambique", "myanmar", "namibia", "nepal",
  "netherlands", "new zealand", "nicaragua", "niger", "nigeria",
  "north korea", "north macedonia", "norway", "oman", "pakistan", "panama",
  "papua new guinea", "paraguay", "peru", "philippines", "poland",
  "portugal", "qatar", "romania", "russia", "rwanda", "saudi arabia",
  "senegal", "serbia", "singapore", "slovakia", "slovenia", "somalia",
  "south africa", "south korea", "south sudan", "spain", "sri lanka",
  "sudan", "sweden", "switzerland", "syria", "taiwan", "tajikistan",
  "tanzania", "thailand", "togo", "trinidad and tobago", "tunisia",
  "turkey", "turkmenistan", "uganda", "ukraine", "united arab emirates",
  "united kingdom", "united states", "uruguay", "uzbekistan", "venezuela",
  "vietnam", "yemen", "zambia", "zimbabwe",
];

export const isDepthAllowed = (value) => DEPTHS.includes(value);

export const isCountryAllowed = (value) =>
  typeof value === "string" && COUNTRIES.includes(value.trim().toLowerCase());

export const isPageInRange = (page) => {
  const pageNumber = Number(page);
  return Number.isInteger(pageNumber) && pageNumber === 1;
};

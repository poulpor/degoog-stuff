// Fichier de données de localisation / marchés pour le plugin Staan.
// Documentation : https://docs.staan.ai/api/search
// Nomenclature conservée du logiciel degoog (plugin Brave dont ce plugin s'inspire).

// Valeurs autorisées pour le paramètre "market" d'après la documentation de Staan.
// À vérifier côté doc ("show more") : seules les 8 premières sont confirmées.
export const MARKETS = [
  "fr-fr",
  "de-de",
  "en-us",
  "en-gb",
  "en-fr",
  "en-ca",
  "en-au",
  "en-in",
  "en-ie",
  "en-nz",
  "en-za",
  "en-sg",
];

export const DEFAULT_MARKET = MARKETS[0];

export const isMarketAllowed = (market) => {
  if (!market) return false;
  return MARKETS.includes(String(market));
};

export const marketOptions = MARKETS;
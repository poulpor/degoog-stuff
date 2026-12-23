import { SETTINGS_SCHEMA } from "./settings.js";
import { buildRequest } from "./request.js";
import { parseResults } from "./parse.js";
import { loadUnits, saveUnits } from "./units.js";

const initialUnits = loadUnits();

export default class IbouSearchEngine {
  isClientExposed = false;
  name = "ibou";
  bangShortcut = "ibou";
  settingsSchema = SETTINGS_SCHEMA;

  apiKey = "";
  maxResults = 10;
  detail = "results";

  lastUnitsRemaining = initialUnits.remaining;
  lastUnitsUpdatedAt = initialUnits.updatedAt;

  routes = [
    {
      method: "get",
      path: "/units-remaining",
      handler: async () => {
        return Response.json({
          remaining: this.lastUnitsRemaining,
          updatedAt: this.lastUnitsUpdatedAt,
        });
      },
    },
  ];

  configure(settings) {
    this.apiKey = settings.apiKey || "";
    this.maxResults = Math.min(
      Math.max(Number(settings.maxResults) || 10, 1),
      20
    );
    this.detail = settings.detail === "passage" ? "passage" : "results";
  }

  async executeSearch(query, page = 1, timeFilter, context) {
    if (!this.apiKey || !query?.trim()) return [];

    // ibou ne propose pas de pagination : une seule requête suffit.
    if ((page || 1) > 1) return [];

    const doFetch = context?.fetch ?? fetch;
    const { url, options } = buildRequest(
      this.apiKey,
      this.detail,
      query,
      timeFilter,
      this.maxResults
    );

    try {
      const response = await doFetch(url, options);

      // Capturer les en-têtes avant tout retour anticipé :
      // une réponse en erreur (429 par exemple) contient encore le solde.
      const unitsRemaining = response.headers.get("x-units-remaining");

      if (unitsRemaining !== null) {
        const parsedUnits = Number(unitsRemaining);

        if (Number.isFinite(parsedUnits)) {
          this.lastUnitsRemaining = parsedUnits;
          this.lastUnitsUpdatedAt = new Date().toISOString();
          saveUnits(this.lastUnitsRemaining, this.lastUnitsUpdatedAt);
        }
      }

      context?.sentinel?.(response, this.name);

      if (!response.ok) return [];

      return parseResults(await response.json(), this.name);
    } catch (error) {
      if (error?.name === "SentinelBreach") throw error;
      return [];
    }
  }
}

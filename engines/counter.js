import { existsSync, readFileSync, writeFileSync } from "fs";

const FILE = new URL("./usage-counter.json", import.meta.url);

const currentMonth = () => new Date().toISOString().slice(0, 7);

const load = () => {
  try {
    if (existsSync(FILE)) {
      const data = JSON.parse(readFileSync(FILE, "utf8"));
      return {
        month: data?.month ?? null,
        searches: Number(data?.searches) || 0,
      };
    }
  } catch {
    // fichier corrompu : on repart d'un état vide
  }
  return { month: null, searches: 0 };
};

const state = load();

const save = () => {
  try {
    writeFileSync(FILE, JSON.stringify(state));
  } catch {
    // écriture impossible : le compteur reste en mémoire
  }
};

const rollover = () => {
  const month = currentMonth();
  if (state.month === month) return;
  state.month = month;
  state.searches = 0;
  save();
};

export const recordUsage = (usage) => {
  rollover();

  const count = Array.isArray(usage)
    ? usage
        .filter((item) => item?.name === "sku_search")
        .reduce((sum, item) => sum + (Number(item.count) || 0), 0)
    : 1;

  if (!count) return;
  state.searches += count;
  save();
};

export const getSnapshot = () => {
  rollover();

  const now = new Date();
  const nextReset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  return {
    month: state.month,
    searches: state.searches,
    nextReset: nextReset.toISOString().slice(0, 10),
  };
};
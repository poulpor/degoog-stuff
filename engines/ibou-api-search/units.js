import { existsSync, readFileSync, renameSync, writeFileSync } from "fs";

const FILE = new URL("./units-cache.json", import.meta.url);
const TMP = new URL("./units-cache.json.tmp", import.meta.url);

export const loadUnits = () => {
  try {
    if (existsSync(FILE)) {
      const data = JSON.parse(readFileSync(FILE, "utf8"));
      const remaining = Number(data?.remaining);
      if (Number.isFinite(remaining)) {
        return { remaining, updatedAt: data?.updatedAt ?? null };
      }
    }
  } catch {
    // fichier corrompu : on repart sans valeur
  }
  return { remaining: null, updatedAt: null };
};

export const saveUnits = (remaining, updatedAt) => {
  try {
    writeFileSync(TMP, JSON.stringify({ remaining, updatedAt }));
    renameSync(TMP, FILE);
  } catch {
    // écriture impossible : la valeur reste en mémoire
  }
};

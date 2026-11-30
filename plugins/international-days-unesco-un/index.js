let locales = {};
let settings = {
  language: "en",
};

const DEFAULT_LANGUAGE = "en";
const DEFAULT_POSITION = "knowledge-panel";

const LANGUAGE_IDS = ["en", "fr", "es", "it", "pl"];

const SETTINGS_SCHEMA = [
  {
    key: "language",
    label: "Language",
    type: "select",
    options: LANGUAGE_IDS,
    default: DEFAULT_LANGUAGE,
    description:
      "Language used for the panel title, labels, and international-day descriptions.",
  },
];

function applySettings(saved = {}) {
  settings.language = LANGUAGE_IDS.includes(saved.language)
    ? saved.language
    : DEFAULT_LANGUAGE;
}

function getLocale(language) {
  return locales[language] ?? locales[DEFAULT_LANGUAGE] ?? null;
}

function getTodayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}-${day}`;
}

function formatToday(language, date = new Date()) {
  const localeMap = {
    en: "en-GB",
    fr: "fr-FR",
    es: "es-ES",
    it: "it-IT",
    pl: "pl-PL",
  };

  const formatter = new Intl.DateTimeFormat(localeMap[language] ?? "en-GB", {
    day: "numeric",
    month: "long",
  });

  return formatter.format(date);
}

function getDaysForToday(language, date = new Date()) {
  const locale = getLocale(language);
  if (!locale) return [];

  const today = getTodayKey(date);

  return (locale.days ?? [])
    .filter((entry) => entry.date === today)
    .map((entry) => ({
      title: entry.title ?? "",
      description: entry.description ?? "",
      url: entry.url ?? "",
    }));
}

function escapeHtml(value) {
  if (typeof value !== "string") return "";

  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildSearchUrl(query) {
  return `/?q=${encodeURIComponent(query)}`;
}

function buildDayHtml(day, locale) {
  const title = escapeHtml(day.title);
  const description = day.description
    ? `<p class="id-description">${escapeHtml(day.description)}</p>`
    : "";

  const searchUrl = buildSearchUrl(day.title);

  return `
    <div class="id-day">
      <span class="id-badge">${escapeHtml(locale.badge)}</span>
      <a
        class="id-link"
        href="${escapeHtml(searchUrl)}"
        title="${escapeHtml(locale.searchTooltip)}"
      >
        ${title}
      </a>
      ${description}
    </div>
  `;
}

export const slot = {
  id: "international-days-unesco-un",
  name: "International days",
  description:
    "Displays the UNESCO and/or United Nations international day(s) for today.",

  position: DEFAULT_POSITION,

  slotPositions: [
    "above-sidebar",
    "knowledge-panel",
    "below-sidebar",
  ],

  isClientExposed: false,

  settingsSchema: SETTINGS_SCHEMA,

  async init(ctx) {
    locales = {};

    for (const language of LANGUAGE_IDS) {
      try {
        const raw = await ctx.readFile(`locales/${language}.json`);
        locales[language] = JSON.parse(raw);
      } catch (error) {
        console.error(
          `[international-days] Unable to read locales/${language}.json:`,
          error
        );
      }
    }
  },

  configure(saved = {}) {
    applySettings(saved);
  },

  async trigger() {
    return true;
  },

  async execute() {
    const language = settings.language;
    const locale = getLocale(language);

    if (!locale) {
      console.error(
        `[international-days] Locale not found for language: ${language}`
      );

      return { html: "" };
    }

    const days = getDaysForToday(language);

    if (days.length === 0) {
      return { html: "" };
    }

    const today = formatToday(language);
    const heading = (locale.heading ?? "").replace("{date}", today);

    const items = days
      .map((day) => buildDayHtml(day, locale))
      .join("");

    return {
      title: locale.panelTitle,
      html: `
        <div class="id-panel">
          <div class="id-heading">${escapeHtml(heading)}</div>
          ${items}
        </div>
      `,
    };
  },
};

export const slotPlugin = slot;
export default slot;
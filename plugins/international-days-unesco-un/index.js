let locales = {};
let settings = {
  language: "en",
  panelOrder: -2,
};

const DEFAULT_LANGUAGE = "en";
const DEFAULT_POSITION = "above-sidebar";
const DEFAULT_PANEL_ORDER = -2;

const LANGUAGE_IDS = ["en", "en-US", "fr", "es", "it", "pl"];

const LOCALE_FILES = {
  en: "locales/en.json",
  "en-US": "locales/en.json",
  fr: "locales/fr.json",
  es: "locales/es.json",
  it: "locales/it.json",
  pl: "locales/pl.json",
};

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
  {
    key: "panelOrder",
    label: "Panel order",
    type: "number",
    default: DEFAULT_PANEL_ORDER,
    description:
      "CSS order used to position the panel within the sidebar. Lower values appear first.",
  },
];

function applySettings(saved = {}) {
  settings.language = LANGUAGE_IDS.includes(saved.language)
    ? saved.language
    : DEFAULT_LANGUAGE;

  const order = Number(saved.panelOrder);

  settings.panelOrder = Number.isFinite(order)
    ? order
    : DEFAULT_PANEL_ORDER;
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
    "en-US": "en-US",
    fr: "fr-FR",
    es: "es-ES",
    it: "it-IT",
    pl: "pl-PL",
  };

  const formatter = new Intl.DateTimeFormat(localeMap[language] ?? "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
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
        const raw = await ctx.readFile(LOCALE_FILES[language]);
        locales[language] = JSON.parse(raw);
      } catch (error) {
        console.error(
          `[international-days] Unable to read ${LOCALE_FILES[language]}:`,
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

    const today = formatToday(language);
    const dateHeading = (locale.heading ?? "").replace("{date}", today);

    const count = days.length;

    let countLabel;

    if (count === 0) {
      countLabel = locale.noCelebration ?? "";
    } else if (count === 1) {
      countLabel = (locale.countOne ?? "1 international day")
        .replace("{count}", "1");
    } else {
      countLabel = (locale.countMany ?? "{count} international days")
        .replace("{count}", String(count));
    }

    const separator = locale.titleSeparator ?? " · ";

    const heading = countLabel
      ? `${dateHeading}${separator}${countLabel}`
      : dateHeading;

    const items = days.length
      ? days
          .map((day) => buildDayHtml(day, locale))
          .join("")
      : `<p class="id-empty">${escapeHtml(locale.noCelebration ?? "")}</p>`;

    return {
      title: "",
      html: `
        <div
          class="id-days"
          data-title="${escapeHtml(heading)}"
          data-order="${settings.panelOrder}"
        >
          <div class="degoog-accordion">
            <button
              type="button"
              class="degoog-accordion-toggle"
              aria-expanded="false"
            >
              <span>${escapeHtml(heading)}</span>
              <i
                class="fa-solid fa-chevron-down accordion-chevron"
                aria-hidden="true"
              ></i>
            </button>

            <div class="degoog-accordion-body">
              <div class="degoog-accordion-inner">
                ${items}
              </div>
            </div>
          </div>
        </div>
      `,
    };
  },
};

export const slotPlugin = slot;
export default slot;

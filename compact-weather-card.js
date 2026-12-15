/**
 * Compact Weather Card for Home Assistant
 *
 * Shows active weather warnings first (DWD Unwetterwarnungen), then the
 * current weather with the UV index (OpenUV) and a one-line forecast for
 * tomorrow. Everything is configured in the visual editor.
 *
 * No build step, no external dependencies.
 */

const CARD_VERSION = "1.0.0";
const HOUR = 3600 * 1000;

const OPENUV = "openuv";
const DWD = "dwd_weather_warnings";

// translation_key of sibling entities → internal role (found via the device)
const SIBLINGS = {
  [OPENUV]: { current_uv_index: "uv", max_uv_index: "uv_max", protection_window: "uv_window" },
  [DWD]: { current_warning_level: true, advance_warning_level: true },
};

const DEFAULTS = {
  show_details: true,
  show_uv_details: true,
  show_tomorrow: true,
  show_advance_warnings: true,
};

// shared palette: UV categories and DWD warning levels use the same steps
const LEVEL_COLORS = ["#43a047", "#f2c200", "#f57c00", "#e53935", "#8e24aa"];
const WARN_COLORS = { 1: LEVEL_COLORS[1], 2: LEVEL_COLORS[2], 3: LEVEL_COLORS[3], 4: LEVEL_COLORS[4] };

const TINTS = {
  sun: "#f9a825",
  night: "#5c6bc0",
  cloud: "#90a4ae",
  rain: "#1e88e5",
  snow: "#4fc3f7",
  storm: "#7e57c2",
  fog: "#90a4ae",
  wind: "#26a69a",
};

const CONDITION_TINT = {
  sunny: "sun",
  "clear-night": "night",
  partlycloudy: "sun",
  cloudy: "cloud",
  rainy: "rain",
  pouring: "rain",
  snowy: "snow",
  "snowy-rainy": "snow",
  hail: "storm",
  lightning: "storm",
  "lightning-rainy": "storm",
  fog: "fog",
  windy: "wind",
  "windy-variant": "wind",
  exceptional: "storm",
};

// Material Design Icons (Apache 2.0) – inlined so the card has no icon dependency
const ICONS = {
  alert: "M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",
  chevron: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
  water: "M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z",
  wind:
    "M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",
  shield:
    "M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1M12,7C14.76,7 17,9.24 17,12C17,14.76 14.76,17 12,17C9.24,17 7,14.76 7,12C7,9.24 9.24,7 12,7Z",
};

const I18N = {
  de: {
    now: "Jetzt",
    today: "Heute",
    tomorrow: "Morgen",
    feels: "gefühlt {v}",
    until: "bis {t}",
    from: "ab {t}",
    range: "{a} – {b}",
    more: "+{n} weitere",
    level: "Stufe {n}",
    levels: { 1: "Wetterwarnung", 2: "Markante Wetterwarnung", 3: "Unwetterwarnung", 4: "Extremes Unwetter" },
    uv: "UV",
    uv_levels: ["niedrig", "mäßig", "hoch", "sehr hoch", "extrem"],
    uv_max: "max {v} um {t}",
    uv_max_short: "max {v}",
    protection: "Sonnenschutz {r}",
    protection_now: "Sonnenschutz bis {t}",
    no_weather: "Bitte im Editor eine Wetter-Entität auswählen.",
    unavailable: "Wetter-Entität nicht verfügbar",
    loading: "Vorhersage wird geladen …",
    compass: ["N", "NO", "O", "SO", "S", "SW", "W", "NW"],
    conditions: {
      sunny: "Sonnig",
      "clear-night": "Klar",
      partlycloudy: "Teilweise bewölkt",
      cloudy: "Bewölkt",
      rainy: "Regen",
      pouring: "Starkregen",
      snowy: "Schnee",
      "snowy-rainy": "Schneeregen",
      hail: "Hagel",
      lightning: "Gewitter",
      "lightning-rainy": "Gewitter mit Regen",
      fog: "Nebel",
      windy: "Windig",
      "windy-variant": "Windig, bewölkt",
      exceptional: "Außergewöhnlich",
    },
    editor: {
      entity: "Wetter-Entität",
      temperature_entity: "Temperatursensor (optional, statt Wetter-Temperatur)",
      uv_entity: "OpenUV UV-Index (optional)",
      warning_entity: "DWD Unwetterwarnungen – eine oder mehrere Regionen (optional)",
      title: "Titel (optional)",
      show_details: "Regen & Wind",
      show_uv_details: "UV-Maximum & Schutzfenster",
      show_tomorrow: "Vorhersage morgen",
      show_advance_warnings: "Bevorstehende Warnungen",
    },
  },
  en: {
    now: "Now",
    today: "Today",
    tomorrow: "Tomorrow",
    feels: "feels like {v}",
    until: "until {t}",
    from: "from {t}",
    range: "{a} – {b}",
    more: "+{n} more",
    level: "Level {n}",
    levels: { 1: "Weather warning", 2: "Severe weather warning", 3: "Storm warning", 4: "Extreme weather" },
    uv: "UV",
    uv_levels: ["low", "moderate", "high", "very high", "extreme"],
    uv_max: "max {v} at {t}",
    uv_max_short: "max {v}",
    protection: "Sun protection {r}",
    protection_now: "Sun protection until {t}",
    no_weather: "Please select a weather entity in the editor.",
    unavailable: "Weather entity unavailable",
    loading: "Loading forecast …",
    compass: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
    conditions: {
      sunny: "Sunny",
      "clear-night": "Clear",
      partlycloudy: "Partly cloudy",
      cloudy: "Cloudy",
      rainy: "Rain",
      pouring: "Heavy rain",
      snowy: "Snow",
      "snowy-rainy": "Sleet",
      hail: "Hail",
      lightning: "Thunderstorm",
      "lightning-rainy": "Thunderstorm with rain",
      fog: "Fog",
      windy: "Windy",
      "windy-variant": "Windy, cloudy",
      exceptional: "Exceptional",
    },
    editor: {
      entity: "Weather entity",
      temperature_entity: "Temperature sensor (optional, replaces weather temperature)",
      uv_entity: "OpenUV UV index (optional)",
      warning_entity: "DWD weather warnings – one or more regions (optional)",
      title: "Title (optional)",
      show_details: "Rain & wind",
      show_uv_details: "UV maximum & protection window",
      show_tomorrow: "Forecast tomorrow",
      show_advance_warnings: "Upcoming warnings",
    },
  },
};

/* --------------------------------------------------------------- helpers */

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function fmt(str, vars) {
  return str.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

function num(v) {
  if (v === null || v === undefined || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function parseDate(v) {
  if (!v) return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function svgIcon(path, size = 18) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;
}

function fireEvent(node, type, detail) {
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

// DWD texts come with ragged line breaks: trim lines, no blank lines
function tidy(s) {
  return String(s || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n");
}

/** warning_entity may be a single id (older configs) or a list */
function warningList(cfg) {
  const v = cfg.warning_entity;
  return (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
}

function uvLevel(v) {
  if (v < 3) return 0;
  if (v < 6) return 1;
  if (v < 8) return 2;
  if (v < 11) return 3;
  return 4;
}

// readable foreground on a level color (yellow needs dark text)
function onColor(color) {
  return color === LEVEL_COLORS[1] ? "#1a1a1a" : "#fff";
}

// "STARKES GEWITTER mit HAGEL" → "Starkes Gewitter mit Hagel"
function prettyEvent(s) {
  return String(s || "")
    .split(/\s+/)
    .map((w) => (w === w.toUpperCase() && /\p{L}/u.test(w) ? w.charAt(0) + w.slice(1).toLowerCase() : w))
    .join(" ");
}

/* ------------------------------------------------------- weather icons */

let iconUid = 0;
const CLOUD = "M18 46h28a10 10 0 0 0 0-20a14 14 0 0 0-27-3a11 11 0 0 0-1 23z";
const C = {
  sun: "#fbbf24",
  moon: "#f6d36b",
  cloud: "#cfd8e3",
  cloudDark: "#94a3b8",
  rain: "#3b82f6",
  snow: "#7dd3fc",
  bolt: "#f59e0b",
  line: "#94a3b8",
};

function sunShape(cx, cy, r) {
  let rays = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(a) * (r + 4);
    const y1 = cy + Math.sin(a) * (r + 4);
    const x2 = cx + Math.cos(a) * (r + 8.5);
    const y2 = cy + Math.sin(a) * (r + 8.5);
    rays += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }
  return `<g stroke="${C.sun}" stroke-width="3" stroke-linecap="round">${rays}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.sun}"/>`;
}

function moonShape(cx, cy, r) {
  const id = `wc-moon-${++iconUid}`;
  return `<mask id="${id}"><rect width="64" height="64" fill="#fff"/><circle cx="${cx + r * 0.75}" cy="${cy - r * 0.55}" r="${r * 0.85}" fill="#000"/></mask>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.moon}" mask="url(#${id})"/>`;
}

function cloudShape(x, y, s, color = C.cloud) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="${CLOUD}" fill="${color}"/>`;
}

function drops(xs, color = C.rain) {
  return `<g stroke="${color}" stroke-width="3" stroke-linecap="round">${xs
    .map((x) => `<line x1="${x}" y1="47" x2="${x - 3}" y2="56"/>`)
    .join("")}</g>`;
}

function flakes(pts, color = C.snow) {
  return pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${color}"/>`).join("");
}

const BOLT = `<path d="M35 38 25 52h7l-4 11 12-15h-7l4-10z" fill="${C.bolt}"/>`;

function weatherSvg(condition, night, size) {
  let g;
  const up = (s) => `<g transform="translate(0 -5)">${s}</g>`;
  switch (condition) {
    case "sunny":
      g = sunShape(32, 32, 12);
      break;
    case "clear-night":
      g = moonShape(30, 34, 17);
      break;
    case "partlycloudy":
      g = (night ? moonShape(23, 24, 11) : sunShape(23, 23, 9)) + cloudShape(8, 10, 0.9);
      break;
    case "cloudy":
      g = cloudShape(14, 0, 0.8, C.cloudDark) + cloudShape(0, 6, 1);
      break;
    case "rainy":
      g = up(cloudShape(0, 0, 1) + drops([24, 34, 44]));
      break;
    case "pouring":
      g = up(cloudShape(0, 0, 1, C.cloudDark) + drops([20, 28, 36, 44]));
      break;
    case "snowy":
      g = up(cloudShape(0, 0, 1) + flakes([[22, 51], [32, 57], [42, 51]]));
      break;
    case "snowy-rainy":
      g = up(cloudShape(0, 0, 1) + drops([24, 40]) + flakes([[32, 55]]));
      break;
    case "hail":
      g = up(cloudShape(0, 0, 1, C.cloudDark) + flakes([[22, 52], [32, 57], [42, 52]], "#bfdbfe"));
      break;
    case "lightning":
      g = up(cloudShape(0, 0, 1, C.cloudDark)) + BOLT;
      break;
    case "lightning-rainy":
      g = up(cloudShape(0, 0, 1, C.cloudDark) + drops([20, 46])) + BOLT;
      break;
    case "fog":
      g =
        up(cloudShape(0, 0, 1)) +
        `<g stroke="${C.line}" stroke-width="3" stroke-linecap="round"><line x1="12" y1="50" x2="52" y2="50"/><line x1="18" y1="57" x2="46" y2="57"/></g>`;
      break;
    case "windy":
    case "windy-variant":
      g =
        (condition === "windy-variant" ? cloudShape(14, -6, 0.75) : "") +
        `<g fill="none" stroke="${C.line}" stroke-width="3.2" stroke-linecap="round">
          <path d="M8 30h30a7 7 0 1 0-7-7"/><path d="M8 40h40a7 7 0 1 1-7 7"/><path d="M8 50h16"/></g>`;
      break;
    case "exceptional":
      g = `<path d="M32 8 58 54H6z" fill="${LEVEL_COLORS[2]}"/><rect x="29.5" y="24" width="5" height="16" rx="2" fill="#fff"/><circle cx="32" cy="46" r="3" fill="#fff"/>`;
      break;
    default:
      g = cloudShape(0, 6, 1);
  }
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${g}</svg>`;
}

/* ------------------------------------------------------------------ card */

class CompactWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._expanded = false;
    this._forecast = undefined;
  }

  static getConfigElement() {
    return document.createElement("compact-weather-card-editor");
  }

  static getStubConfig(hass) {
    const regs = Object.values(hass.entities || {});
    const states = Object.keys(hass.states || {});
    const byKey = (platform, key) => regs.find((e) => e.platform === platform && e.translation_key === key)?.entity_id;
    const cfg = { entity: states.find((id) => id.startsWith("weather.")) || "" };
    const uv = byKey(OPENUV, "current_uv_index");
    const warn = regs.filter((e) => e.platform === DWD && e.translation_key === "current_warning_level").map((e) => e.entity_id);
    if (uv) cfg.uv_entity = uv;
    if (warn.length) cfg.warning_entity = warn;
    return cfg;
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const prevEntity = this._config?.entity;
    this._config = { ...DEFAULTS, ...config };
    if (prevEntity !== this._config.entity) this._resubscribe();
    this._refs = null;
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._subscribe();
    // HA replaces a state object whenever it changes, so comparing the
    // objects is enough to skip renders for unrelated entity updates
    const ents = this._resolveEntities();
    const refs = [hass.locale, hass.language, hass.states["sun.sun"], ...Object.values(ents).map((id) => hass.states[id])];
    const prev = this._refs;
    if (!prev || prev.length !== refs.length || refs.some((r, i) => r !== prev[i])) {
      this._refs = refs;
      this._render();
    }
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    // keep relative times ("until 18:00", tomorrow) fresh
    this._timer = setInterval(() => this._render(), 60 * 1000);
    this._subscribe();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._unsubscribe();
  }

  getCardSize() {
    const c = this._config || DEFAULTS;
    return 3 + (c.show_tomorrow ? 1 : 0) + (this._warnings?.().length ? 1 : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  /* ------------------------------------------------------ forecast data */

  _forecastType() {
    const features = num(this._hass?.states[this._config?.entity]?.attributes.supported_features) || 0;
    if (features & 1) return "daily";
    if (features & 4) return "twice_daily";
    if (features & 2) return "hourly";
    return undefined;
  }

  _subscribe() {
    if (this._unsub || !this.isConnected || !this._hass?.connection || !this._config?.entity) return;
    const type = this._forecastType();
    if (!type || !this._hass.states[this._config.entity]) return;
    this._forecastKind = type;
    this._unsub = this._hass.connection
      .subscribeMessage(
        (ev) => {
          this._forecast = ev.forecast || [];
          this._render();
        },
        { type: "weather/subscribe_forecast", forecast_type: type, entity_id: this._config.entity }
      )
      .catch(() => {
        this._unsub = undefined;
        this._forecast = [];
        this._render();
      });
  }

  _unsubscribe() {
    const unsub = this._unsub;
    this._unsub = undefined;
    unsub?.then((fn) => fn?.()).catch(() => {});
  }

  _resubscribe() {
    this._unsubscribe();
    this._forecast = undefined;
    this._subscribe();
  }

  /** Summary {condition, temp, templow, precipitation, ...} of one day */
  _daySummary(dayKey) {
    const items = (this._forecast || []).filter((f) => {
      const d = parseDate(f.datetime);
      return d && this._dayKey(d) === dayKey;
    });
    if (!items.length) return undefined;
    if (this._forecastKind === "daily") return items[0];

    // twice_daily / hourly → aggregate
    const vals = (k) => items.map((f) => num(f[k])).filter((v) => v !== undefined);
    const temps = vals("temperature");
    const lows = vals("templow");
    const precip = vals("precipitation");
    const prob = vals("precipitation_probability");
    const wind = vals("wind_speed");
    const day = items.filter((f) => (f.is_daytime ?? true) && (this._forecastKind !== "hourly" || this._hourOf(parseDate(f.datetime)) >= 8));
    const counts = {};
    for (const f of day.length ? day : items) counts[f.condition] = (counts[f.condition] || 0) + 1;
    const condition = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const windMaxIdx = items.findIndex((f) => num(f.wind_speed) === Math.max(...wind));
    return {
      condition,
      temperature: temps.length ? Math.max(...temps) : undefined,
      templow: [...temps, ...lows].length ? Math.min(...temps, ...lows) : undefined,
      precipitation: precip.length ? precip.reduce((a, b) => a + b, 0) : undefined,
      precipitation_probability: prob.length ? Math.max(...prob) : undefined,
      wind_speed: wind.length ? Math.max(...wind) : undefined,
      wind_bearing: windMaxIdx >= 0 ? items[windMaxIdx].wind_bearing : undefined,
    };
  }

  /* -------------------------------------------------------- data access */

  get _t() {
    const lang = (this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2);
    return I18N[lang] || I18N.en;
  }

  get _lang() {
    return this._hass?.locale?.language || this._hass?.language || "en";
  }

  get _tz() {
    // respect the user's "use server or local time zone" profile setting
    if (this._hass?.locale?.time_zone === "local") return undefined;
    return this._hass?.config?.time_zone || undefined;
  }

  _resolveEntities() {
    const hass = this._hass;
    const cfg = this._config || {};
    const result = {};
    if (!hass) return result;
    if (cfg.entity) result.weather = cfg.entity;
    if (cfg.temperature_entity) result.temperature = cfg.temperature_entity;

    // the editor asks for one entity per integration, the siblings come from its device
    const addSiblings = (entityId, platform, mainRole) => {
      if (!entityId) return;
      result[mainRole] = entityId;
      const deviceId = hass.entities?.[entityId]?.device_id;
      if (!deviceId) return;
      for (const e of Object.values(hass.entities)) {
        if (e.device_id !== deviceId || e.platform !== platform) continue;
        const role = SIBLINGS[platform][e.translation_key];
        if (role && !result[role]) result[role] = e.entity_id;
      }
    };
    addSiblings(cfg.uv_entity, OPENUV, "uv");
    // one or more DWD regions; older HA versions also have a separate advance sensor per region
    const warnIds = new Set();
    for (const id of warningList(cfg)) {
      warnIds.add(id);
      const deviceId = hass.entities?.[id]?.device_id;
      if (!deviceId) continue;
      for (const e of Object.values(hass.entities)) {
        if (e.device_id === deviceId && e.platform === DWD && SIBLINGS[DWD][e.translation_key]) warnIds.add(e.entity_id);
      }
    }
    [...warnIds].forEach((id, i) => (result[`warn_${i}`] = id));
    // explicit overrides (e.g. for setups without entity registry info)
    for (const [role, id] of Object.entries(cfg.entities || {})) if (id) result[role] = id;
    this._entities = result;
    return result;
  }

  _state(role) {
    const id = this._entities?.[role];
    const st = id ? this._hass.states[id] : undefined;
    return st && st.state !== "unavailable" ? st : undefined;
  }

  _warnings() {
    const now = Date.now();
    const out = [];
    const seen = new Set();
    const sources = Object.keys(this._entities || {}).filter((r) => r.startsWith("warn_"));
    const regions = new Set();
    for (const role of sources) {
      const st = this._state(role);
      if (!st) continue;
      const a = st.attributes;
      const count = num(a.warning_count) || 0;
      for (let i = 1; i <= count; i++) {
        const p = `warning_${i}_`;
        const level = num(a[p + "level"]);
        if (!level) continue;
        const start = parseDate(a[p + "start"]);
        const end = parseDate(a[p + "end"]);
        if (end && end.getTime() < now) continue;
        const upcoming = !!start && start.getTime() > now;
        if (upcoming && !this._config?.show_advance_warnings) continue;
        // the same warning is often issued for the district and the municipality
        const key = `${a[p + "name"]}|${start?.getTime()}|${level}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          name: prettyEvent(a[p + "name"] || a[p + "headline"]),
          headline: a[p + "headline"],
          description: tidy(a[p + "description"]),
          instruction: tidy(a[p + "instruction"]),
          level: Math.min(4, level),
          start,
          end,
          upcoming,
          region: a.region_name,
        });
        if (a.region_name) regions.add(a.region_name);
      }
    }
    // region only matters when several are shown
    if (regions.size < 2) out.forEach((w) => delete w.region);
    // active before upcoming, then by severity, then by start
    return out.sort((x, y) => x.upcoming - y.upcoming || y.level - x.level || (x.start || 0) - (y.start || 0));
  }

  /* --------------------------------------------------------- formatting */

  _fmtNum(v, digits = 0) {
    return new Intl.NumberFormat(this._lang, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
  }

  _fmtTime(d) {
    return new Intl.DateTimeFormat(this._lang, { hour: "2-digit", minute: "2-digit", timeZone: this._tz }).format(d);
  }

  _dayKey(d) {
    return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: this._tz }).format(d);
  }

  _hourOf(d) {
    const p = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: this._tz }).formatToParts(d);
    return Number(p.find((x) => x.type === "hour")?.value);
  }

  _fmtDayTime(d) {
    const t = this._t;
    const now = new Date();
    const key = this._dayKey(d);
    if (key === this._dayKey(now)) return this._fmtTime(d);
    const day =
      key === this._dayKey(new Date(now.getTime() + 24 * HOUR))
        ? t.tomorrow
        : new Intl.DateTimeFormat(this._lang, { weekday: "short", timeZone: this._tz }).format(d);
    return `${day} ${this._fmtTime(d)}`;
  }

  _fmtWind(speed, bearing) {
    const unit = this._state("weather")?.attributes.wind_speed_unit || "km/h";
    let s = `${this._fmtNum(speed)} ${unit}`;
    const b = num(bearing);
    if (b !== undefined) s += ` ${this._t.compass[Math.round((((b % 360) + 360) % 360) / 45) % 8]}`;
    return s;
  }

  _fmtPrecip(f) {
    const parts = [];
    const p = num(f.precipitation);
    const prob = num(f.precipitation_probability);
    if (prob !== undefined) parts.push(`${this._fmtNum(prob)} %`);
    if (p !== undefined) {
      const unit = this._state("weather")?.attributes.precipitation_unit || "mm";
      parts.push(`${this._fmtNum(p, p > 0 && p < 10 ? 1 : 0)} ${unit}`);
    }
    return parts.join(" · ");
  }

  _chip(icon, text) {
    return text ? `<span class="chip">${svgIcon(icon, 14)}${esc(text)}</span>` : "";
  }

  /* ------------------------------------------------------------- render */

  _render() {
    if (!this._config || !this._hass) return;
    const t = this._t;
    const c = this._config;
    this._resolveEntities();
    if (!this._unsub && this._forecast === undefined) this._subscribe();

    let body;
    if (!c.entity) {
      body = `<div class="hint">${esc(t.no_weather)}</div>`;
    } else if (!this._state("weather")) {
      body = `<div class="hint warning">${esc(t.unavailable)}: ${esc(c.entity)}</div>`;
    } else {
      const warnings = this._warnings();
      body = [
        warnings.length ? this._renderWarnings(warnings) : "",
        this._renderNow(),
        c.show_uv_details ? this._renderUvDetails() : "",
        c.show_tomorrow ? this._renderTomorrow() : "",
      ].join("");
    }

    this.shadowRoot.innerHTML = `
      <style>${STYLES}</style>
      <ha-card>
        ${c.title ? `<div class="card-header">${esc(c.title)}</div>` : ""}
        <div class="content">${body}</div>
      </ha-card>`;

    const root = this.shadowRoot;
    const more = (sel, role) =>
      root.querySelectorAll(sel).forEach((el) =>
        el.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const id = this._entities[role];
          if (id) fireEvent(this, "hass-more-info", { entityId: id });
        })
      );
    more(".now-main, .tomorrow", "weather");
    more(".uv", "uv");
    more(".uv-details", "uv_max");
    const banner = root.querySelector(".warn-banner");
    const toggle = () => {
      this._expanded = !this._expanded;
      this._render();
    };
    banner?.addEventListener("click", toggle);
    banner?.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggle();
      }
    });
  }

  _renderWarnings(warnings) {
    const t = this._t;
    const top = warnings[0];
    const color = WARN_COLORS[top.level];
    const when = (w) => {
      if (w.upcoming) {
        const from = fmt(t.from, { t: this._fmtDayTime(w.start) });
        if (!w.end) return from;
        // the end only needs a day if it differs from the start's
        const end = this._dayKey(w.end) === this._dayKey(w.start) ? this._fmtTime(w.end) : this._fmtDayTime(w.end);
        return fmt(t.range, { a: from, b: end });
      }
      return w.end ? fmt(t.until, { t: this._fmtDayTime(w.end) }) : "";
    };
    const sub = [t.levels[top.level], when(top)].filter(Boolean).join(" · ");
    const others = warnings.length - 1;

    const details = this._expanded
      ? `<div class="warn-details">${warnings
          .map(
            (w) => `
          <div class="warn-item" style="--wc:${WARN_COLORS[w.level]}">
            <div class="warn-item-head"><span class="dot"></span><b>${esc(w.name)}</b>
              <span class="warn-item-meta">${esc([fmt(t.level, { n: w.level }), when(w), w.region].filter(Boolean).join(" · "))}</span></div>
            ${w.description ? `<div class="warn-desc">${esc(w.description)}</div>` : ""}
            ${w.instruction ? `<div class="warn-instr">${esc(w.instruction)}</div>` : ""}
          </div>`
          )
          .join("")}</div>`
      : "";

    return `
      <div class="warn${top.upcoming ? " upcoming" : ""}${this._expanded ? " open" : ""}" style="--wc:${color};--wfg:${onColor(color)}">
        <div class="warn-banner" role="button" tabindex="0" aria-expanded="${this._expanded}">
          <div class="warn-icon">${svgIcon(ICONS.alert, 20)}</div>
          <div class="warn-text">
            <div class="warn-title">${esc(top.name)}${
              others > 0
                ? `<span class="warn-more">${warnings
                    .slice(1)
                    .map((w) => `<span class="dot${w.upcoming ? " hollow" : ""}" style="--wc:${WARN_COLORS[w.level]}"></span>`)
                    .join("")}${esc(fmt(t.more, { n: others }))}</span>`
                : ""
            }</div>
            <div class="warn-sub">${esc(sub)}</div>
          </div>
          <div class="chev">${svgIcon(ICONS.chevron, 22)}</div>
        </div>
        ${details}
      </div>`;
  }

  _renderNow() {
    const t = this._t;
    const c = this._config;
    const w = this._state("weather");
    const a = w.attributes;
    const cond = w.state;
    const night = this._hass.states["sun.sun"]?.state === "below_horizon" || cond === "clear-night";
    const tint = TINTS[CONDITION_TINT[cond] === "sun" && night ? "night" : CONDITION_TINT[cond] || "cloud"];

    // temperature: own sensor wins
    const sensor = this._state("temperature");
    let temp = num(a.temperature);
    let unit = a.temperature_unit || "°C";
    if (sensor && num(sensor.state) !== undefined) {
      temp = num(sensor.state);
      unit = sensor.attributes.unit_of_measurement || unit;
    }
    const deg = unit.replace(/[CF]$/, "");
    const feels = num(a.apparent_temperature);

    const sub = [t.conditions[cond] || cond, feels !== undefined ? fmt(t.feels, { v: `${this._fmtNum(feels)}${deg}` }) : ""]
      .filter(Boolean)
      .join(" · ");

    let chips = "";
    if (c.show_details) {
      const today = this._forecast ? this._daySummary(this._dayKey(new Date())) : undefined;
      // hourly forecasts only cover the hours left today: the current reading belongs in the range too
      let hi = num(today?.temperature);
      let lo = num(today?.templow);
      if (hi !== undefined && lo !== undefined && temp !== undefined) {
        hi = Math.max(hi, temp);
        lo = Math.min(lo, temp);
      }
      const range =
        hi !== undefined && lo !== undefined
          ? `<span class="chip range"><b>${this._fmtNum(lo)}°</b><span class="sep">/</span><b>${this._fmtNum(hi)}°</b></span>`
          : "";
      const ws = num(a.wind_speed);
      chips = `<div class="chips">${range}${today ? this._chip(ICONS.water, this._fmtPrecip(today)) : ""}${
        ws !== undefined ? this._chip(ICONS.wind, this._fmtWind(ws, a.wind_bearing)) : ""
      }</div>`;
    }

    return `
      <div class="now" style="--tint:${tint}">
        <div class="now-main" role="button" tabindex="0">
          <div class="now-icon">${weatherSvg(cond, night, 68)}</div>
          <div class="now-text">
            <div class="temp">${temp !== undefined ? esc(this._fmtNum(temp, 1)) : "–"}<span class="deg">${esc(unit)}</span></div>
            <div class="cond">${esc(sub)}</div>
            ${chips}
          </div>
        </div>
        ${this._renderUvBadge()}
      </div>`;
  }

  _renderUvBadge() {
    const st = this._state("uv");
    const v = num(st?.state);
    if (v === undefined) return "";
    const lvl = uvLevel(v);
    const color = LEVEL_COLORS[lvl];
    return `
      <div class="uv" role="button" tabindex="0" style="--uc:${color};--ufg:${onColor(color)}" title="UV ${esc(this._fmtNum(v, 1))}">
        <div class="uv-ring"><span class="uv-val">${esc(this._fmtNum(Math.round(v)))}</span><span class="uv-lbl">${esc(this._t.uv)}</span></div>
        <div class="uv-cat">${esc(this._t.uv_levels[lvl])}</div>
      </div>`;
  }

  _renderUvDetails() {
    const t = this._t;
    const max = this._state("uv_max");
    const win = this._state("uv_window");
    const parts = [];
    const mv = num(max?.state);
    let color = LEVEL_COLORS[0];
    if (mv !== undefined) {
      color = LEVEL_COLORS[uvLevel(mv)];
      const at = parseDate(max.attributes.time);
      const v = this._fmtNum(Math.round(mv));
      parts.push(at && this._dayKey(at) === this._dayKey(new Date()) ? fmt(t.uv_max, { v, t: this._fmtTime(at) }) : fmt(t.uv_max_short, { v }));
    }
    let active = false;
    if (win) {
      const s = parseDate(win.attributes.start_time);
      const e = parseDate(win.attributes.end_time);
      const now = Date.now();
      if (e && e.getTime() > now && this._dayKey(e) === this._dayKey(new Date())) {
        active = win.state === "on" || (s && s.getTime() <= now);
        parts.push(
          active
            ? fmt(t.protection_now, { t: this._fmtTime(e) })
            : fmt(t.protection, { r: fmt(t.range, { a: s ? this._fmtTime(s) : "", b: this._fmtTime(e) }) })
        );
      }
    }
    if (!parts.length) return "";
    return `
      <div class="uv-details${active ? " active" : ""}" role="button" tabindex="0" style="--uc:${color}">
        ${svgIcon(ICONS.shield, 15)}<span>${parts.map(esc).join(" · ")}</span>
      </div>`;
  }

  _renderTomorrow() {
    const t = this._t;
    if (this._forecast === undefined) {
      return this._forecastType() ? `<div class="tomorrow muted">${esc(t.loading)}</div>` : "";
    }
    const f = this._daySummary(this._dayKey(new Date(Date.now() + 24 * HOUR)));
    if (!f) return "";
    const hi = num(f.temperature);
    const lo = num(f.templow);
    const ws = num(f.wind_speed);
    return `
      <div class="tomorrow" role="button" tabindex="0">
        <span class="tm-label">${esc(t.tomorrow)}</span>
        <span class="tm-icon">${weatherSvg(f.condition, false, 30)}</span>
        <span class="tm-cond">${esc(t.conditions[f.condition] || f.condition || "")}</span>
        <span class="tm-temp">${lo !== undefined ? `<span class="lo">${esc(this._fmtNum(lo))}°</span><span class="sep">/</span>` : ""}${
          hi !== undefined ? `<b>${esc(this._fmtNum(hi))}°</b>` : ""
        }</span>
        ${
          this._config.show_details
            ? `<span class="tm-extra">${this._chip(ICONS.water, this._fmtPrecip(f))}${ws !== undefined ? this._chip(ICONS.wind, this._fmtWind(ws, f.wind_bearing)) : ""}</span>`
            : ""
        }
      </div>`;
  }
}

const STYLES = `
  :host { display: block; }
  ha-card { overflow: hidden; height: 100%; box-sizing: border-box; }
  .card-header { padding: 16px 16px 0; font-size: 20px; font-weight: 500; color: var(--ha-card-header-color, var(--primary-text-color)); }
  .content { padding: 14px 16px 16px; display: flex; flex-direction: column; gap: 12px; }
  .hint { color: var(--secondary-text-color); font-size: 14px; }
  .warning { color: var(--warning-color, #ffa600); }
  [role="button"] { cursor: pointer; outline: none; }
  [role="button"]:focus-visible { box-shadow: 0 0 0 2px var(--primary-color); }

  /* warnings */
  .warn { border-radius: 14px; background: color-mix(in srgb, var(--wc) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--wc) 45%, transparent); overflow: hidden; }
  .warn.upcoming { background: color-mix(in srgb, var(--wc) 7%, transparent); border-style: dashed; }
  .warn-banner { display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 12px; border-radius: 14px; }
  .warn-icon { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center;
    color: var(--wfg); background: var(--wc); box-shadow: 0 0 0 4px color-mix(in srgb, var(--wc) 25%, transparent); }
  .warn:not(.upcoming) .warn-icon { animation: pulse 2.4s ease-in-out infinite; }
  @keyframes pulse { 50% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--wc) 10%, transparent); } }
  .warn-text { flex: 1; min-width: 0; }
  .warn-title { font-size: 16px; font-weight: 600; color: var(--primary-text-color); display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  .warn-more { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); display: inline-flex; align-items: center; gap: 3px; }
  .warn-more .dot:last-of-type { margin-right: 2px; }
  .dot.hollow { background: transparent; box-shadow: inset 0 0 0 2px var(--wc); }
  .warn-sub { font-size: 13px; color: var(--secondary-text-color); margin-top: 1px; }
  .chev { flex: none; color: var(--secondary-text-color); display: grid; transition: transform .2s; }
  .warn.open .chev { transform: rotate(180deg); }
  .warn-details { padding: 0 12px 12px; display: flex; flex-direction: column; gap: 10px; }
  .warn-item { padding-top: 10px; border-top: 1px solid color-mix(in srgb, var(--wc) 30%, transparent); font-size: 13px; color: var(--primary-text-color); }
  .warn-item-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .warn-item-meta { color: var(--secondary-text-color); }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--wc); flex: none; }
  .warn-desc, .warn-instr { white-space: pre-line; }
  .warn-desc { margin-top: 4px; line-height: 1.4; }
  .warn-instr { margin-top: 4px; line-height: 1.4; color: var(--secondary-text-color); font-style: italic; }

  /* now */
  .now { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin: 0 -4px; border-radius: 16px;
    background: linear-gradient(135deg, color-mix(in srgb, var(--tint) 18%, transparent), color-mix(in srgb, var(--tint) 4%, transparent)); }
  .now-main { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; border-radius: 12px; }
  .now-icon { flex: none; display: grid; filter: drop-shadow(0 2px 4px rgba(0,0,0,.12)); }
  .now-text { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .temp { font-size: 40px; font-weight: 600; line-height: 1; letter-spacing: -.02em; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
  .deg { font-size: 18px; font-weight: 500; color: var(--secondary-text-color); margin-left: 2px; vertical-align: top; position: relative; top: 4px; }
  .cond { font-size: 14px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chips { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 2px; }
  .chip { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; color: var(--secondary-text-color); white-space: nowrap; font-variant-numeric: tabular-nums; }
  .chip svg { opacity: .8; }
  .chip b, .tm-temp b { color: var(--primary-text-color); font-weight: 600; }
  .sep { opacity: .5; margin: 0 2px; }

  /* uv */
  .uv { flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; border-radius: 12px; padding: 2px; }
  .uv-ring { width: 52px; height: 52px; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: var(--ufg); background: var(--uc); box-shadow: 0 0 0 4px color-mix(in srgb, var(--uc) 25%, transparent); line-height: 1; }
  .uv-val { font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .uv-lbl { font-size: 10px; font-weight: 600; letter-spacing: .06em; opacity: .85; margin-top: 1px; }
  .uv-cat { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; }
  .uv-details { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--secondary-text-color); margin-top: -4px; padding: 0 2px; border-radius: 8px; }
  .uv-details svg { color: var(--uc); flex: none; }
  .uv-details.active { color: var(--primary-text-color); font-weight: 500; }

  /* tomorrow */
  .tomorrow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 10px; border-radius: 12px;
    background: var(--secondary-background-color, rgba(127,127,127,.08)); font-size: 14px; color: var(--primary-text-color); }
  .tomorrow.muted { color: var(--secondary-text-color); font-size: 13px; cursor: default; }
  .tm-label { font-size: 12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--secondary-text-color); min-width: 56px; }
  .tm-icon { display: grid; flex: none; }
  .tm-cond { flex: 1; min-width: 70px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--secondary-text-color); }
  .tm-temp { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .tm-temp .lo { color: var(--secondary-text-color); }
  .tm-extra { display: flex; gap: 12px; flex-wrap: wrap; }

  @media (prefers-reduced-motion: reduce) { .warn-icon { animation: none !important; } .chev { transition: none; } }
`;

/* ---------------------------------------------------------------- editor */

class CompactWeatherCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  _render() {
    if (!this._hass || !this._config) return;
    const lang = (this._hass.locale?.language || this._hass.language || "en").slice(0, 2);
    const labels = (I18N[lang] || I18N.en).editor;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => labels[s.name] || s.name;
      this._form.addEventListener("value-changed", (ev) => {
        const cfg = { ...ev.detail.value };
        // keep the YAML tidy: drop cleared optional fields
        for (const k of ["title", "temperature_entity", "uv_entity", "warning_entity"]) {
          if (!cfg[k] || (Array.isArray(cfg[k]) && !cfg[k].length)) delete cfg[k];
        }
        this._config = cfg;
        fireEvent(this, "config-changed", { config: this._config });
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = [
      { name: "entity", required: true, selector: { entity: { domain: "weather" } } },
      { name: "temperature_entity", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
      { name: "uv_entity", selector: { entity: { filter: { integration: OPENUV, domain: "sensor" } } } },
      { name: "warning_entity", selector: { entity: { multiple: true, filter: { integration: DWD, domain: "sensor" } } } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "show_details", selector: { boolean: {} } },
          { name: "show_uv_details", selector: { boolean: {} } },
          { name: "show_tomorrow", selector: { boolean: {} } },
          { name: "show_advance_warnings", selector: { boolean: {} } },
        ],
      },
      { name: "title", selector: { text: {} } },
    ];
    const data = { ...DEFAULTS, ...this._config };
    if (data.warning_entity !== undefined) data.warning_entity = warningList(data);
    this._form.data = data;
  }
}

customElements.define("compact-weather-card", CompactWeatherCard);
customElements.define("compact-weather-card-editor", CompactWeatherCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "compact-weather-card",
  name: "Compact Weather Card",
  description: "Wetterwarnungen (DWD), aktuelles Wetter, UV-Index (OpenUV) und Vorhersage für morgen",
  preview: true,
  documentationURL: "https://github.com/zulu101/ha-weather-card",
});

console.info(`%c COMPACT-WEATHER-CARD %c ${CARD_VERSION} `, "color:#fff;background:#1e88e5;font-weight:700", "color:#1e88e5;background:#fff");

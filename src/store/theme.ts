import type { Brand, Theme, ThemeColors } from "../data/content";
import { defaultTheme } from "../data/content";

// ---------------------------------------------------------------------------
// ШРИФТЫ (все с кириллицей)
// ---------------------------------------------------------------------------

export interface FontDef {
  id: string;
  label: string;
  stack: string;
  url?: string;
  kind: "body" | "display" | "mono";
}

export const fonts: FontDef[] = [
  {
    id: "Onest",
    label: "Onest — спокойный гротеск",
    stack: '"Onest", ui-sans-serif, system-ui, sans-serif',
    kind: "body",
    url: "https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap",
  },
  {
    id: "Golos Text",
    label: "Golos Text — официальный, dense",
    stack: '"Golos Text", ui-sans-serif, system-ui, sans-serif',
    kind: "body",
    url: "https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700;800&display=swap",
  },
  {
    id: "Manrope",
    label: "Manrope — геометричный",
    stack: '"Manrope", ui-sans-serif, system-ui, sans-serif',
    kind: "body",
    url: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap",
  },
  {
    id: "Montserrat",
    label: "Montserrat — широкий гротеск",
    stack: '"Montserrat", ui-sans-serif, system-ui, sans-serif',
    kind: "body",
    url: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap",
  },
  {
    id: "Rubik",
    label: "Rubik — скруглённый",
    stack: '"Rubik", ui-sans-serif, system-ui, sans-serif',
    kind: "body",
    url: "https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&display=swap",
  },
  {
    id: "Play",
    label: "Play — технический",
    stack: '"Play", ui-sans-serif, system-ui, sans-serif',
    kind: "body",
    url: "https://fonts.googleapis.com/css2?family=Play:wght@400;700&display=swap",
  },
  {
    id: "Unbounded",
    label: "Unbounded — дисплейный, характерный",
    stack: '"Unbounded", "Onest", sans-serif',
    kind: "display",
    url: "https://fonts.googleapis.com/css2?family=Unbounded:wght@400;500;600;700;800&display=swap",
  },
  {
    id: "Oswald",
    label: "Oswald — узкий, плакатный",
    stack: '"Oswald", "Onest", sans-serif',
    kind: "display",
    url: "https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&display=swap",
  },
  {
    id: "Yeseva One",
    label: "Yeseva One — акцидентный с засечками",
    stack: '"Yeseva One", Georgia, serif',
    kind: "display",
    url: "https://fonts.googleapis.com/css2?family=Yeseva+One&display=swap",
  },
  {
    id: "JetBrains Mono",
    label: "JetBrains Mono — для клавиш и кода",
    stack: '"JetBrains Mono", ui-monospace, monospace',
    kind: "mono",
    url: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&display=swap",
  },
  {
    id: "IBM Plex Mono",
    label: "IBM Plex Mono — печатная машинка",
    stack: '"IBM Plex Mono", ui-monospace, monospace',
    kind: "mono",
    url: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap",
  },
];

export function fontById(id: string): FontDef {
  return fonts.find((f) => f.id === id) ?? fonts[0];
}

export const radiusSteps = [
  { value: 0, label: "Прямые углы" },
  { value: 0.5, label: "Слегка скруглённые" },
  { value: 1, label: "Как в исходной теме" },
  { value: 1.5, label: "Мягкие" },
  { value: 2.2, label: "Очень мягкие" },
];

const radiusBase: [string, number][] = [
  ["--radius-sm", 0.25],
  ["--radius-md", 0.375],
  ["--radius-lg", 0.5],
  ["--radius-xl", 0.75],
  ["--radius-2xl", 1],
  ["--radius-3xl", 1.5],
];

// ---------------------------------------------------------------------------
// ГОТОВЫЕ ТЕМЫ
// ---------------------------------------------------------------------------

type ThemeOverride = Partial<Omit<Theme, "colors" | "fonts">> & {
  colors?: Partial<ThemeColors>;
  fonts?: Partial<Theme["fonts"]>;
};

const T = (over: ThemeOverride, base: Theme = defaultTheme): Theme => ({
  ...base,
  ...over,
  colors: { ...base.colors, ...(over.colors ?? {}) },
  fonts: { ...base.fonts, ...(over.fonts ?? {}) },
});

export interface Preset {
  id: string;
  label: string;
  swatch: string[];
  theme: Theme;
}

export const presets: Preset[] = [
  {
    id: "classic",
    label: "1С:Классика",
    swatch: ["#f4f2ec", "#121215", "#ffc61a"],
    theme: defaultTheme,
  },
  {
    id: "cobalt",
    label: "Кобальт",
    swatch: ["#eff2f8", "#101828", "#3b82f6"],
    theme: T(
      {
        name: "Кобальт",
        colors: {
          paper: "#eff2f8",
          paper2: "#e3e8f2",
          ink: "#101828",
          onBrand: "#0b1220",
          panel: "#0e1726",
          panel2: "#16213a",
          panel3: "#1f2e4d",
          brand: "#4d9bff",
          brand2: "#7cb8ff",
          brandDeep: "#1f6fd6",
        },
        fonts: { display: "Oswald", body: "Golos Text", mono: "IBM Plex Mono" },
      },
      defaultTheme
    ),
  },
  {
    id: "emerald",
    label: "Изумруд",
    swatch: ["#eef4f0", "#0f2320", "#10b981"],
    theme: T(
      {
        name: "Изумруд",
        colors: {
          paper: "#eef4f0",
          paper2: "#e0ebe4",
          ink: "#0f2320",
          onBrand: "#08130f",
          panel: "#0c1f1b",
          panel2: "#12291f",
          panel3: "#1b3a2e",
          brand: "#2fd48f",
          brand2: "#63e3ac",
          brandDeep: "#0f9f66",
        },
        fonts: { display: "Unbounded", body: "Manrope", mono: "JetBrains Mono" },
        texture: "dots",
      },
      defaultTheme
    ),
  },
  {
    id: "coral",
    label: "Коралл",
    swatch: ["#fdf1ee", "#2a1210", "#ff6a3d"],
    theme: T(
      {
        name: "Коралл",
        colors: {
          paper: "#fdf1ee",
          paper2: "#f7e2dc",
          ink: "#2a1210",
          onBrand: "#2a1210",
          panel: "#2a1210",
          panel2: "#3a1a17",
          panel3: "#4d2420",
          brand: "#ff7a45",
          brand2: "#ff9c72",
          brandDeep: "#e04f1c",
        },
        fonts: { display: "Yeseva One", body: "Rubik", mono: "JetBrains Mono" },
        radius: 1.5,
        texture: "diag",
      },
      defaultTheme
    ),
  },
  {
    id: "steel",
    label: "Сталь (тёмная)",
    swatch: ["#12151c", "#e8ecf5", "#ffc61a"],
    theme: T(
      {
        name: "Сталь (тёмная)",
        mode: "dark",
        colors: {
          paper: "#12151c",
          paper2: "#171b24",
          card: "#1c212c",
          ink: "#e9edf6",
          onBrand: "#14171f",
          panel: "#0b0d12",
          panel2: "#101319",
          panel3: "#1a1f29",
          brand: "#ffc61a",
          brand2: "#ffd84d",
          brandDeep: "#d9a400",
        },
        fonts: { display: "Unbounded", body: "Onest", mono: "JetBrains Mono" },
      },
      defaultTheme
    ),
  },
  {
    id: "midnight",
    label: "Полночь (тёмная)",
    swatch: ["#0d1220", "#e7ecff", "#5eead4"],
    theme: T(
      {
        name: "Полночь (тёмная)",
        mode: "dark",
        colors: {
          paper: "#0d1220",
          paper2: "#121a2c",
          card: "#16203a",
          ink: "#e7ecff",
          onBrand: "#0b1020",
          panel: "#080c16",
          panel2: "#0d1424",
          panel3: "#16203a",
          brand: "#5eead4",
          brand2: "#8ef4e2",
          brandDeep: "#2bb79f",
        },
        fonts: { display: "Manrope", body: "Manrope", mono: "IBM Plex Mono" },
        texture: "dots",
        radius: 1.5,
      },
      defaultTheme
    ),
  },
];

// ---------------------------------------------------------------------------
// ПРИМЕНЕНИЕ ТЕМЫ
// ---------------------------------------------------------------------------

const loadedFonts = new Set<string>();

function ensureFont(id: string) {
  if (typeof document === "undefined" || loadedFonts.has(id)) return;
  const f = fontById(id);
  if (!f.url) return;
  loadedFonts.add(id);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = f.url;
  document.head.appendChild(link);
}

export function applyTheme(theme: Theme, brand?: Brand) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const c = { ...defaultTheme.colors, ...theme.colors };

  const set = (k: string, v: string) => root.style.setProperty(k, v);

  set("--color-paper", c.paper);
  set("--color-paper-2", c.paper2);
  set("--color-card", c.card);
  set("--color-ink", c.ink);
  set("--color-onbrand", c.onBrand);
  set("--color-panel", c.panel);
  set("--color-panel-2", c.panel2);
  set("--color-panel-3", c.panel3);
  set("--color-brand", c.brand);
  set("--color-brand-2", c.brand2);
  set("--color-brand-deep", c.brandDeep);

  // тени: в тёмной теме обычные почти не видны
  if (theme.mode === "dark") {
    set("--shadow-card", "0 1px 2px rgba(0,0,0,0.5), 0 8px 24px -12px rgba(0,0,0,0.7)");
    set("--shadow-lift", "0 2px 4px rgba(0,0,0,0.5), 0 20px 44px -18px rgba(0,0,0,0.8)");
  } else {
    root.style.removeProperty("--shadow-card");
    root.style.removeProperty("--shadow-lift");
  }

  set("--font-sans", fontById(theme.fonts.body).stack);
  set("--font-display", fontById(theme.fonts.display).stack);
  set("--font-mono", fontById(theme.fonts.mono).stack);
  [theme.fonts.body, theme.fonts.display, theme.fonts.mono].forEach(ensureFont);

  const k = theme.radius ?? 1;
  radiusBase.forEach(([name, rem]) => set(name, `${(rem * k).toFixed(3)}rem`));

  root.dataset.texture = theme.texture;
  root.dataset.noise = theme.noise ? "on" : "off";
  set("--marquee-duration", `${Math.max(6, theme.marquee || 28)}s`);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", c.panel);
  if (brand?.docTitle) document.title = brand.docTitle;
}

/** Тема для превью: недостающие поля берём из эталона. */
export function normalizeTheme(t?: Partial<Theme>): Theme {
  return {
    ...defaultTheme,
    ...t,
    colors: { ...defaultTheme.colors, ...(t?.colors ?? {}) },
    fonts: { ...defaultTheme.fonts, ...(t?.fonts ?? {}) },
  };
}

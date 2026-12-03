import { z } from "zod";
import { defaultContent, type ContentData } from "../data/content";
import { maxScreenshotDataLength, screenshotDataPattern, screenshotPathPattern } from "./screenshots";

const text = z.string();
const lines = z.array(text);
const labeledField = z.object({ label: text, value: text, wide: z.boolean().optional() });
const step = z.object({
  title: text,
  text,
  kbd: lines.optional(),
  tip: text.optional(),
  warn: text.optional(),
  mock: text.optional(),
});
const section = z.object({
  id: text,
  num: text,
  icon: text,
  title: text,
  tagline: text,
  minutes: z.number(),
  level: text,
  intro: text,
  blocks: z.array(z.object({ id: text, title: text, intro: text.optional(), steps: z.array(step) })),
});
const mock = z.object({
  kind: z.enum(["desktop", "list", "form", "report"]),
  title: text,
  caption: text,
  screenshot: z.union([
    z.strictObject({ path: text.regex(screenshotPathPattern) }),
    z.strictObject({ dataUrl: text.max(maxScreenshotDataLength).regex(screenshotDataPattern) }),
  ]).optional(),
  sections: lines.optional(),
  links: z.array(z.object({ icon: text, label: text, badge: text.optional() })).optional(),
  toolbar: z.array(z.object({ icon: text, label: text, accent: z.boolean().optional() })).optional(),
  fields: z.array(labeledField).optional(),
  tabs: lines.optional(),
  table: z.object({
    columns: lines,
    rows: z.array(lines),
    highlight: z.number().optional(),
    footer: lines.optional(),
  }).optional(),
  actions: z.array(z.object({ label: text, primary: z.boolean().optional() })).optional(),
  settings: z.array(labeledField).optional(),
  status: text.optional(),
});
const color = text.regex(/^#[0-9a-f]{6}$/i);
const theme = z.object({
  name: text,
  mode: z.enum(["light", "dark"]),
  colors: z.object({
    paper: color, paper2: color, card: color, ink: color, onBrand: color,
    panel: color, panel2: color, panel3: color, brand: color, brand2: color, brandDeep: color,
  }),
  fonts: z.object({ body: text, display: text, mono: text }),
  radius: z.number(),
  texture: z.enum(["grid", "dots", "diag", "none"]),
  noise: z.boolean(),
  marquee: z.number(),
  heroGlow: z.boolean(),
});
const contentSchema = z.object({
  hero: z.object({
    kicker: text, badge: text, titleStart: text, titleAccent: text, titleEnd: text,
    description: text, ctaPrimary: text, ctaSecondary: text,
  }),
  howto: z.array(z.object({ n: text, icon: text, t: text, d: text })),
  philosophy: z.object({
    title: text, accent: text, text1: text, text2: text, quote: text, note: text, linkLabel: text,
  }),
  footer: z.object({ line1: text, line2: text }),
  tickerItems: lines,
  sections: z.array(section),
  mocks: z.record(text, mock),
  glossary: z.array(z.object({ term: text, def: text })),
  hotkeys: z.array(z.object({ keys: lines, action: text })),
  faq: z.array(z.object({ q: text, a: text })),
  checklist: lines,
  quiz: z.array(z.object({ q: text, options: lines, answer: z.number(), why: text })),
  services: z.array(z.object({ id: text, icon: text, title: text, desc: text })),
  theme,
  brand: z.object({ name: text, subtitle: text, docTitle: text }),
  home: z.object({
    heroMock: z.boolean(), ticker: z.boolean(), stats: z.boolean(),
    howto: z.boolean(), philosophy: z.boolean(),
  }),
  deploy: z.array(z.object({
    id: text,
    icon: text,
    title: text,
    intro: text.optional(),
    steps: z.array(z.object({
      title: text,
      text: text.optional(),
      list: lines.optional(),
      code: z.object({ lang: text, body: text }).optional(),
      tip: text.optional(),
      note: text.optional(),
      warn: text.optional(),
    })),
  })),
}) satisfies z.ZodType<ContentData>;

const exportSchema = contentSchema.partial().required({ sections: true });

/** У ранних копий отсутствовали настройки оформления и главной страницы. */
export function readGuideContent(value: unknown): ContentData {
  return { ...defaultContent, ...exportSchema.parse(value) };
}

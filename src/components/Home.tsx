import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowDown,
  Clock,
  Search,
  MousePointerClick,
  CheckCircle2,
  CircleDashed,
  Sparkles,
  Plus,
} from "lucide-react";
import { useApp } from "../store/app";
import { normalizeTheme } from "../store/theme";
import { defaultHomeFlags } from "../data/content";
import { ops, uid } from "../store/ops";
import type { HeroData, HowtoItem, PhilosophyData } from "../data/content";
import MockWindow from "./MockWindow";
import { Icon, Reveal, SectionLabel } from "./ui";
import { EditBar } from "./editor/EditBar";
import { useConfirm } from "./editor/EditorModal";
import {
  HeroEditor,
  HowtoEditor,
  MockEditor,
  PhilosophyEditor,
  SectionEditor,
  TickerEditor,
} from "./editor/editors";

interface Props {
  read: string[];
  onNavigate: (page: string) => void;
  onSearch: () => void;
  onAddSection: (id: string) => void;
}

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
};

export default function Home({ read, onNavigate, onSearch, onAddSection }: Props) {
  const { content, update, editMode } = useApp();
  const { sections, hero, howto, philosophy, tickerItems, mocks } = content;
  const home = content.home ?? defaultHomeFlags;
  const theme = normalizeTheme(content.theme);
  const confirm = useConfirm();

  const [editing, setEditing] = useState<null | "hero" | "ticker" | "howto" | "philosophy">(null);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editingMock, setEditingMock] = useState<string | null>(null);

  // макет на первом экране: если «Рабочий стол» удалён — берём первый доступный
  const heroMockKey = mocks.desktop ? "desktop" : Object.keys(mocks)[0];
  const heroMock = mocks[heroMockKey];

  const totalBlocks = sections.reduce((a, s) => a + s.blocks.length, 0);
  const totalSteps = sections.reduce(
    (a, s) => a + s.blocks.reduce((x, b) => x + b.steps.length, 0),
    0
  );
  const totalMin = sections.reduce((a, s) => a + s.minutes, 0);

  const addSection = () => {
    const id = uid("sec");
    update((d) => ops.addSection(d, id));
    onAddSection(id);
  };

  const deleteSection = async (id: string, title: string) => {
    const ok = await confirm({
      title: "Удалить раздел?",
      text: `Раздел «${title}» и все его блоки и шаги будут удалены безвозвратно.`,
      confirmLabel: "Удалить раздел",
    });
    if (ok) update((d) => ops.deleteSection(d, id));
  };

  const editingSectionObj = sections.find((s) => s.id === editingSection);

  return (
    <div>
      {/* ------------------------------ HERO ------------------------------ */}
      <header className="grid-texture noise relative overflow-hidden bg-panel text-white">
        {theme.heroGlow && (
          <>
            <div
              className="pointer-events-none absolute -top-40 right-[-10%] h-[480px] w-[480px] rounded-full opacity-25"
              style={{ background: "radial-gradient(circle, var(--color-brand) 0%, transparent 65%)" }}
            />
            <div
              className="pointer-events-none absolute bottom-[-30%] left-[-10%] h-[420px] w-[420px] rounded-full opacity-10"
              style={{ background: "radial-gradient(circle, var(--color-brand) 0%, transparent 65%)" }}
            />
          </>
        )}

        {editMode && (
          <div className="absolute right-3 top-3 z-20 sm:right-6 sm:top-5">
            <EditBar label="Первый экран" onEdit={() => setEditing("hero")} />
          </div>
        )}

        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-8 lg:pb-24 lg:pt-20">
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <span className="flex items-center gap-2 rounded-full border border-white/15 bg-card/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-brand" />
              {hero.kicker}
            </span>
            <span className="rounded-full bg-brand px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-onbrand">
              {hero.badge}
            </span>
          </motion.div>

          <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <motion.h1
                {...fadeUp}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-[clamp(2rem,5.2vw,3.9rem)] font-bold leading-[1.06] tracking-tight"
              >
                {hero.titleStart}
                <br />
                <span className="text-brand">{hero.titleAccent}</span>
                <br />
                {hero.titleEnd}
              </motion.h1>

              <motion.p
                {...fadeUp}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 max-w-lg text-[15.5px] leading-relaxed text-white/65"
              >
                {hero.description}
              </motion.p>

              <motion.div
                {...fadeUp}
                transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <button
                  onClick={() => onNavigate(sections[0]?.id ?? "home")}
                  className="group flex items-center gap-2.5 rounded-xl bg-brand px-6 py-3.5 text-[14px] font-bold text-onbrand transition-all hover:bg-brand-2 hover:shadow-[0_8px_30px_-6px_rgba(255,198,26,0.5)]"
                >
                  {hero.ctaPrimary}
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  onClick={onSearch}
                  className="flex items-center gap-2.5 rounded-xl border border-white/20 px-5 py-3.5 text-[14px] font-semibold text-white/80 transition-colors hover:bg-white/5"
                >
                  <Search size={15} />
                  {hero.ctaSecondary}
                  <kbd className="kbd kbd-dark ml-1">Ctrl K</kbd>
                </button>
              </motion.div>

              <motion.div
                {...fadeUp}
                transition={{ duration: 0.65, delay: 0.32 }}
                className={`mt-10 flex flex-wrap gap-x-8 gap-y-3 ${home.stats ? "" : "hidden"}`}
              >
                {[
                  { n: String(sections.length), l: "разделов" },
                  { n: `${totalBlocks}`, l: "инструкций" },
                  { n: `${totalSteps}+`, l: "пошаговых действий" },
                  { n: `≈${Math.max(1, Math.round(totalMin / 60))} ч`, l: "на всё про всё" },
                ].map((s) => (
                  <div key={s.l}>
                    <div className="font-display text-2xl font-bold text-brand">{s.n}</div>
                    <div className="text-[11px] uppercase tracking-[0.14em] text-white/45">{s.l}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 40, rotate: 1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={`hidden lg:block ${home.heroMock && heroMock ? "" : "hidden"}`}
            >
              {editMode && heroMock && (
                <div className="relative z-10 mb-2 flex justify-end">
                  <EditBar label="Окно 1С" onEdit={() => setEditingMock(heroMockKey)} />
                </div>
              )}
              <div className="animate-floaty">
                {heroMock && <MockWindow spec={heroMock} float />}
              </div>
            </motion.div>
          </div>

          <motion.button
            onClick={() => onNavigate(sections[0]?.id ?? "home")}
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-14 hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-brand lg:flex"
          >
            <ArrowDown size={13} className="animate-bounce" />
            внизу — карта всех разделов
          </motion.button>
        </div>

        {/* ticker */}
        {home.ticker && (
        <div className="relative border-t border-white/10 bg-panel-2 py-3.5">
          {editMode && (
            <div className="absolute right-3 top-1/2 z-20 -translate-y-1/2 sm:right-6">
              <EditBar label="Бегущая строка" onEdit={() => setEditing("ticker")} />
            </div>
          )}
          <div className="flex overflow-hidden">
            <div className="animate-marquee flex shrink-0 items-center gap-8 pr-8">
              {[...tickerItems, ...tickerItems].map((t, i) => (
                <span key={i} className="flex items-center gap-8 whitespace-nowrap">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-white/55">{t}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand" />
                </span>
              ))}
            </div>
          </div>
        </div>
        )}
      </header>

      {/* --------------------------- КАК УЧИТЬСЯ --------------------------- */}
      {home.howto && (
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <Reveal>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <SectionLabel>Как работать с пособием</SectionLabel>
            </div>
            {editMode && <EditBar label="Блок" onEdit={() => setEditing("howto")} />}
          </div>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {howto.map((c, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="group h-full rounded-2xl border border-ink/10 bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-panel text-brand transition-colors group-hover:bg-brand group-hover:text-onbrand">
                    <Icon name={c.icon} size={20} />
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink/35">
                    {c.n}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[15px] font-bold">{c.t}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink/60">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      )}

      {/* --------------------------- КАРТА РАЗДЕЛОВ --------------------------- */}
      <section className="border-y border-ink/10 bg-paper-2/50 py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <SectionLabel>Маршрут обучения</SectionLabel>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-6 max-w-2xl font-display text-[clamp(1.5rem,3.2vw,2.3rem)] font-bold leading-tight">
              {sections.length === 8 ? "Восемь разделов" : `${sections.length} разделов`} — от входа в систему{" "}
              <span className="hl">до закрытия сессии</span>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sections.map((s, i) => {
              const done = read.includes(s.id);
              const hot = s.level === "ключевой раздел";
              return (
                <Reveal key={s.id} delay={(i % 4) * 0.06}>
                  <div className="relative h-full">
                    <button
                      onClick={() => onNavigate(s.id)}
                      className={`group relative flex h-full w-full flex-col rounded-2xl border p-5 text-left transition-all hover:-translate-y-1 ${
                        hot
                          ? "border-ink bg-panel text-white shadow-lift hover:shadow-[0_24px_50px_-16px_rgba(18,18,21,0.5)]"
                          : "border-ink/10 bg-card shadow-card hover:shadow-lift"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <span
                          className={`font-display text-[26px] font-bold ${
                            hot ? "text-brand" : "text-ink/20 group-hover:text-brand-deep"
                          } transition-colors`}
                        >
                          {s.num}
                        </span>
                        {done ? (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-onbrand">
                            <CheckCircle2 size={14} strokeWidth={2.5} />
                          </span>
                        ) : (
                          <CircleDashed size={18} className={hot ? "text-white/25" : "text-ink/15"} />
                        )}
                      </div>
                      <span
                        className={`mt-4 flex h-9 w-9 items-center justify-center rounded-lg ${
                          hot ? "bg-brand text-onbrand" : "bg-ink/[0.06] text-ink"
                        }`}
                      >
                        <Icon name={s.icon} size={17} />
                      </span>
                      <h3
                        className={`mt-3 font-display text-[14.5px] font-bold leading-snug ${
                          hot ? "text-white" : "text-ink"
                        }`}
                      >
                        {s.title}
                      </h3>
                      <p className={`mt-1.5 flex-1 text-[12px] leading-relaxed ${hot ? "text-white/55" : "text-ink/55"}`}>
                        {s.tagline}
                      </p>
                      <div
                        className={`mt-4 flex items-center justify-between border-t pt-3 text-[10.5px] font-semibold uppercase tracking-wider ${
                          hot ? "border-white/10 text-white/45" : "border-ink/8 text-ink/40"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Clock size={11} /> {s.minutes} мин
                        </span>
                        <span className={`flex items-center gap-1 ${hot ? "text-brand" : "text-ink/60 group-hover:text-ink"}`}>
                          {s.level === "ключевой раздел" ? "важно" : s.level}
                          <ArrowRight size={11} className="transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                    {editMode && (
                      <div className="absolute -top-3.5 right-2 z-20">
                        <EditBar
                          onEdit={() => setEditingSection(s.id)}
                          onUp={i > 0 ? () => update((d) => ops.moveSection(d, s.id, -1)) : undefined}
                          onDown={
                            i < sections.length - 1 ? () => update((d) => ops.moveSection(d, s.id, 1)) : undefined
                          }
                          onDelete={() => deleteSection(s.id, s.title)}
                        />
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}

            {editMode && (
              <button
                onClick={addSection}
                className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-card/60 p-5 text-ink/55 transition-all hover:border-brand-deep hover:bg-brand/15 hover:text-ink"
              >
                <Plus size={22} />
                <span className="font-display text-[13px] font-bold">Добавить раздел</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* --------------------------- ФИЛОСОФИЯ --------------------------- */}
      {home.philosophy && (
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <SectionLabel>Философия пособия</SectionLabel>
              </div>
              {editMode && <EditBar label="Блок" onEdit={() => setEditing("philosophy")} />}
            </div>
            <h2 className="mt-6 font-display text-[clamp(1.4rem,2.8vw,2rem)] font-bold leading-tight">
              {philosophy.title} <span className="hl">{philosophy.accent}</span>
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink/65">{philosophy.text1}</p>
            <p className="mt-3 text-[14px] leading-relaxed text-ink/65">{philosophy.text2}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-2xl border border-ink/10 bg-panel p-7 text-white shadow-lift">
              <div className="flex items-center gap-2 text-brand">
                <Sparkles size={16} />
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em]">Главная мысль</span>
              </div>
              <p className="mt-4 font-display text-[clamp(1.05rem,2vw,1.35rem)] font-medium leading-snug">
                {philosophy.quote}
              </p>
              <p className="mt-4 text-[12.5px] leading-relaxed text-white/50">{philosophy.note}</p>
              <button
                onClick={() => onNavigate("orders")}
                className="group mt-6 flex items-center gap-2 text-[13px] font-bold text-brand transition-colors hover:text-brand-2"
              >
                <MousePointerClick size={15} />
                {philosophy.linkLabel}
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>
      )}

      {/* ------------------------------ РЕДАКТОРЫ ------------------------------ */}
      {editing === "hero" && (
        <HeroEditor
          value={hero}
          onClose={() => setEditing(null)}
          onSave={(v: HeroData) => {
            update((d) => {
              d.hero = v;
            });
            setEditing(null);
          }}
        />
      )}
      {editing === "ticker" && (
        <TickerEditor
          value={tickerItems}
          onClose={() => setEditing(null)}
          onSave={(v) => {
            update((d) => {
              d.tickerItems = v;
            });
            setEditing(null);
          }}
        />
      )}
      {editing === "howto" && (
        <HowtoEditor
          value={howto}
          onClose={() => setEditing(null)}
          onSave={(v: HowtoItem[]) => {
            update((d) => {
              d.howto = v;
            });
            setEditing(null);
          }}
        />
      )}
      {editing === "philosophy" && (
        <PhilosophyEditor
          value={philosophy}
          onClose={() => setEditing(null)}
          onSave={(v: PhilosophyData) => {
            update((d) => {
              d.philosophy = v;
            });
            setEditing(null);
          }}
        />
      )}
      {editingSectionObj && (
        <SectionEditor
          section={editingSectionObj}
          onClose={() => setEditingSection(null)}
          onSave={(patch) => {
            update((d) => ops.updateSection(d, editingSectionObj.id, patch));
            setEditingSection(null);
          }}
        />
      )}
      {editMode && editingMock && <MockEditor mockKey={editingMock} onClose={() => setEditingMock(null)} />}
    </div>
  );
}

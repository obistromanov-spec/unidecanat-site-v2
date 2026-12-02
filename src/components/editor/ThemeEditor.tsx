import { useState } from "react";
import { Palette, RotateCcw, Sparkles } from "lucide-react";
import type { Theme, ThemeColors, HomeFlags, Brand } from "../../data/content";
import { defaultTheme, defaultBrand, defaultHomeFlags } from "../../data/content";
import { fonts, presets, radiusSteps, fontById } from "../../store/theme";
import { useApp } from "../../store/app";
import { EditorModal } from "./EditorModal";
import { Field, Segmented, SelectInput, TextArea, TextInput, Toggle } from "./Fields";

// ---------------------------------------------------------------------------
// Выбор цвета: нативный пипетка + hex-поле
// ---------------------------------------------------------------------------

const colorFields: { key: keyof ThemeColors; label: string; hint?: string }[] = [
  { key: "paper", label: "Фон страницы" },
  { key: "paper2", label: "Фон секций", hint: "Серые подложки между разделами" },
  { key: "card", label: "Карточки" },
  { key: "ink", label: "Текст" },
  { key: "onBrand", label: "Текст на акценте", hint: "Надписи на жёлтых плашках и кнопках" },
  { key: "panel", label: "Панели", hint: "Меню, шапки разделов, цитаты" },
  { key: "panel2", label: "Панели, фон 2" },
  { key: "panel3", label: "Панели, фон 3" },
  { key: "brand", label: "Акцент" },
  { key: "brand2", label: "Акцент светлый" },
  { key: "brandDeep", label: "Акцент тёмный" },
];

function ColorRow({ value, onChange, label, hint }: { value: string; onChange: (v: string) => void; label: string; hint?: string }) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";
  return (
    <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-card px-3 py-2">
      <input
        type="color"
        value={safe}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border border-ink/15 bg-transparent p-0.5"
        aria-label={label}
      />
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-semibold text-ink">{label}</div>
        {hint && <div className="text-[10.5px] leading-tight text-ink/45">{hint}</div>}
      </div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-[92px] shrink-0 rounded-lg border border-ink/15 bg-card px-2 py-1.5 text-center font-mono text-[11.5px] uppercase outline-none focus:border-brand-deep"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Модальное окно оформления
// ---------------------------------------------------------------------------

export function ThemeModal({ onClose }: { onClose: () => void }) {
  const { content, update } = useApp();
  const theme = content.theme ?? defaultTheme;
  const [tab, setTab] = useState<"presets" | "colors" | "type" | "effects">("presets");

  const setTheme = (patch: Partial<Theme>) =>
    update((d) => {
      d.theme = { ...defaultTheme, ...d.theme, ...patch };
    });
  const setColor = (key: keyof ThemeColors, v: string) =>
    update((d) => {
      d.theme = { ...defaultTheme, ...d.theme, colors: { ...defaultTheme.colors, ...d.theme.colors, [key]: v } };
    });

  return (
    <EditorModal
      title="Оформление пособия"
      subtitle="Изменения сразу видны в черновике"
      size="xl"
      onClose={onClose}
      saveLabel="Готово"
      onSave={onClose}
      extra={
        <button
          type="button"
          onClick={() => setTheme(defaultTheme)}
          className="mr-auto flex items-center gap-1.5 rounded-xl border border-ink/15 px-3.5 py-2.5 text-[12.5px] font-semibold text-ink/60 transition-colors hover:bg-card"
        >
          <RotateCcw size={13} />
          Вернуть исходное
        </button>
      }
    >
      <Segmented
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { value: "presets", label: "Готовые темы" },
          { value: "colors", label: "Цвета" },
          { value: "type", label: "Шрифты" },
          { value: "effects", label: "Детали" },
        ]}
      />

      {tab === "presets" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {presets.map((p) => {
            const active = p.theme.name === theme.name;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setTheme({ ...p.theme })}
                className={`overflow-hidden rounded-2xl border text-left transition-all hover:-translate-y-0.5 ${
                  active ? "border-brand-deep ring-2 ring-brand/40" : "border-ink/12"
                }`}
              >
                <div className="flex h-16 items-end gap-1 p-2.5" style={{ background: p.theme.colors.paper }}>
                  <span className="h-full flex-1 rounded-md" style={{ background: p.theme.colors.panel }} />
                  <span className="h-8 w-8 rounded-md" style={{ background: p.theme.colors.brand }} />
                  <span className="h-5 w-5 rounded-md" style={{ background: p.theme.colors.card, border: `1px solid ${p.theme.colors.ink}22` }} />
                </div>
                <div className="bg-card px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
                    {active && <Sparkles size={12} className="text-brand-deep" />}
                    {p.label}
                  </div>
                  <div className="mt-1 flex gap-1">
                    {p.swatch.map((c) => (
                      <span key={c} className="h-2.5 w-2.5 rounded-full ring-1 ring-ink/10" style={{ background: c }} />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {tab === "colors" && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            {colorFields.map((f) => (
              <ColorRow key={f.key} label={f.label} hint={f.hint} value={theme.colors[f.key]} onChange={(v) => setColor(f.key, v)} />
            ))}
          </div>
          <div className="rounded-xl border border-ink/10 bg-paper-2/60 px-4 py-3 text-[12px] leading-relaxed text-ink/60">
            <Palette size={13} className="mr-1.5 inline text-brand-deep" />
            Текст, разделители и полупрозрачные подложки берут цвет из «Текста» — правя его, вы меняете
            всю типографику сразу. «Панели» — это тёмные поверхности: меню, шапки, цитаты.
          </div>
        </>
      )}

      {tab === "type" && (
        <div className="space-y-4">
          {(
            [
              { key: "display", label: "Заголовки", sample: "Приказ о зачислении · Ведомость" },
              { key: "body", label: "Основной текст", sample: "Документ действует после проведения" },
              { key: "mono", label: "Клавиши и код", sample: "Ctrl + Enter" },
            ] as const
          ).map((row) => (
            <Field key={row.key} label={row.label} hint={fontById(theme.fonts[row.key]).label}>
              <SelectInput
                value={theme.fonts[row.key]}
                onChange={(v) => setTheme({ fonts: { ...theme.fonts, [row.key]: v } })}
                options={fonts.map((f) => ({ value: f.id, label: f.label }))}
              />
            </Field>
          ))}
          <div
            className="rounded-2xl border border-ink/10 bg-card p-5"
            style={{ fontFamily: fontById(theme.fonts.display).stack }}
          >
            <div className="text-[22px] font-bold leading-tight">Проверьте читаемость заголовка</div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink/70" style={{ fontFamily: fontById(theme.fonts.body).stack }}>
              А так будет выглядеть обычный текст инструкции: создайте документ, заполните шапку и
              проведите приказ — все шесть групп отразятся в отчётах.
            </p>
          </div>
          <Field label="Форма кнопок и карточек">
            <Segmented
              value={theme.radius}
              onChange={(v) => setTheme({ radius: Number(v) })}
              options={radiusSteps.map((r) => ({ value: r.value, label: r.label }))}
            />
          </Field>
        </div>
      )}

      {tab === "effects" && (
        <div className="space-y-4">
          <Field label="Фон в шапках" hint="Тонкая сетка поверх тёмных панелей.">
            <Segmented
              value={theme.texture}
              onChange={(v) => setTheme({ texture: v as Theme["texture"] })}
              options={[
                { value: "grid", label: "Сетка" },
                { value: "dots", label: "Точки" },
                { value: "diag", label: "Диагонали" },
                { value: "none", label: "Без фона" },
              ]}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Зернистость (шум)">
              <Toggle value={theme.noise} onChange={(v) => setTheme({ noise: v })} labelOn="Есть" labelOff="Нет" />
            </Field>
            <Field label="Свечение за макетом на главной">
              <Toggle value={theme.heroGlow} onChange={(v) => setTheme({ heroGlow: v })} labelOn="Есть" labelOff="Нет" />
            </Field>
          </div>
          <Field label={`Скорость бегущей строки: ${theme.marquee} с`}>
            <input
              type="range"
              min={8}
              max={60}
              step={2}
              value={theme.marquee}
              onChange={(e) => setTheme({ marquee: Number(e.target.value) })}
              className="w-full accent-[var(--color-brand-deep)]"
            />
          </Field>
          <Field label="Режим" hint="Нужен для корректных теней в тёмных темах.">
            <Segmented
              value={theme.mode}
              onChange={(v) => setTheme({ mode: v as Theme["mode"] })}
              options={[
                { value: "light", label: "Светлый" },
                { value: "dark", label: "Тёмный" },
              ]}
            />
          </Field>
        </div>
      )}
    </EditorModal>
  );
}

// ---------------------------------------------------------------------------
// Название сайта + состав главной страницы
// ---------------------------------------------------------------------------

export function SiteModal({ onClose }: { onClose: () => void }) {
  const { content, update } = useApp();
  const brand = content.brand ?? defaultBrand;
  const home = content.home ?? defaultHomeFlags;

  const setBrand = (patch: Partial<Brand>) =>
    update((d) => {
      d.brand = { ...defaultBrand, ...d.brand, ...patch };
      document.title = patch.docTitle ?? d.brand.docTitle;
    });
  const setHome = (patch: Partial<HomeFlags>) =>
    update((d) => {
      d.home = { ...defaultHomeFlags, ...d.home, ...patch };
    });

  return (
    <EditorModal title="Главная страница" subtitle="название пособия и состав экрана" onClose={onClose} onSave={onClose} saveLabel="Готово">
      <Field label="Название (в меню и шапке)" required>
        <TextInput value={brand.name} onChange={(v) => setBrand({ name: v })} />
      </Field>
      <Field label="Подпись под названием">
        <TextInput value={brand.subtitle} onChange={(v) => setBrand({ subtitle: v })} />
      </Field>
      <Field label="Заголовок вкладки браузера" hint="То, что видно вверху окна браузера и в истории.">
        <TextArea value={brand.docTitle} onChange={(v) => setBrand({ docTitle: v })} rows={2} />
      </Field>

      <div className="border-t border-ink/10 pt-4">
        <div className="mb-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
          Что показывать на обзоре
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Макет окна 1С в первом экране">
            <Toggle value={home.heroMock} onChange={(v) => setHome({ heroMock: v })} labelOn="Показан" labelOff="Скрыт" />
          </Field>
          <Field label="Счётчики (разделов, шагов)">
            <Toggle value={home.stats} onChange={(v) => setHome({ stats: v })} labelOn="Показаны" labelOff="Скрыты" />
          </Field>
          <Field label="Бегущая строка">
            <Toggle value={home.ticker} onChange={(v) => setHome({ ticker: v })} labelOn="Показана" labelOff="Скрыта" />
          </Field>
          <Field label="Блок «Как работать с пособием»">
            <Toggle value={home.howto} onChange={(v) => setHome({ howto: v })} labelOn="Показан" labelOff="Скрыт" />
          </Field>
          <Field label="Блок «Философия пособия»">
            <Toggle value={home.philosophy} onChange={(v) => setHome({ philosophy: v })} labelOn="Показан" labelOff="Скрыт" />
          </Field>
        </div>
      </div>
    </EditorModal>
  );
}

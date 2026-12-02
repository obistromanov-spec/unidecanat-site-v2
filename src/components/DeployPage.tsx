import { useState } from "react";
import { motion } from "framer-motion";
import { Terminal, Plus, GitBranch } from "lucide-react";
import type { DeploySection, DeployStep } from "../data/content";
import { useApp } from "../store/app";
import { arr, uid } from "../store/ops";
import { Icon, Reveal, SectionLabel, Tip, Warn } from "./ui";
import CodeBlock from "./CodeBlock";
import { EditBar } from "./editor/EditBar";
import { EditorModal, useConfirm } from "./editor/EditorModal";
import { Field, StringList, TextArea, TextInput, Toggle } from "./editor/Fields";

// ---------------------------------------------------------------------------
// Редактор шага инструкции
// ---------------------------------------------------------------------------

function DeployStepEditor({
  step,
  subtitle,
  onSave,
  onClose,
}: {
  step: DeployStep;
  subtitle?: string;
  onSave: (s: DeployStep) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<DeployStep>(step);
  const set = (p: Partial<DeployStep>) => setD((x) => ({ ...x, ...p }));
  const [hasCode, setHasCode] = useState(!!step.code);

  const save = () => {
    const next: DeployStep = { ...d, title: d.title.trim() || "Шаг" };
    if (!hasCode) delete next.code;
    const list = (d.list ?? []).map((x) => x.trim()).filter(Boolean);
    if (list.length) next.list = list;
    else delete next.list;
    (["text", "tip", "warn", "note"] as const).forEach((k) => {
      if (!next[k]?.trim()) delete next[k];
    });
    onSave(next);
  };

  return (
    <EditorModal title="Шаг инструкции" subtitle={subtitle} onClose={onClose} onSave={save}>
      <Field label="Заголовок" required>
        <TextInput value={d.title} onChange={(v) => set({ title: v })} />
      </Field>
      <Field label="Текст">
        <TextArea value={d.text ?? ""} onChange={(v) => set({ text: v })} rows={3} />
      </Field>
      <Field label="Список действий" hint="Каждый пункт — с новой строки-поля.">
        <StringList values={d.list ?? []} onChange={(v) => set({ list: v })} multiline addLabel="Добавить пункт" />
      </Field>
      <Field label="Блок кода / команды">
        <Toggle value={hasCode} onChange={setHasCode} labelOn="Есть код" labelOff="Без кода" />
      </Field>
      {hasCode && (
        <>
          <Field label="Подпись блока" hint="Например: терминал, .gitignore, deploy.yml">
            <TextInput value={d.code?.lang ?? ""} onChange={(v) => set({ code: { lang: v, body: d.code?.body ?? "" } })} />
          </Field>
          <Field label="Содержимое" required>
            <TextArea
              value={d.code?.body ?? ""}
              rows={8}
              onChange={(v) => set({ code: { lang: d.code?.lang ?? "терминал", body: v } })}
            />
          </Field>
        </>
      )}
      <Field label="Совет">
        <TextArea value={d.tip ?? ""} onChange={(v) => set({ tip: v })} rows={2} />
      </Field>
      <Field label="Важно / предупреждение">
        <TextArea value={d.warn ?? ""} onChange={(v) => set({ warn: v })} rows={2} />
      </Field>
    </EditorModal>
  );
}

function DeploySectionEditor({
  section,
  onSave,
  onClose,
}: {
  section: DeploySection;
  onSave: (s: Partial<DeploySection>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(section.title);
  const [intro, setIntro] = useState(section.intro ?? "");
  const [icon, setIcon] = useState(section.icon);
  return (
    <EditorModal
      title="Раздел инструкции"
      onClose={onClose}
      onSave={() => onSave({ title: title.trim() || "Раздел", intro: intro.trim() || undefined, icon })}
    >
      <Field label="Название" required>
        <TextInput value={title} onChange={setTitle} />
      </Field>
      <Field label="Вступление">
        <TextArea value={intro} onChange={setIntro} rows={3} />
      </Field>
      <Field label="Иконка">
        <TextInput value={icon} onChange={setIcon} placeholder="Rocket, Terminal, GitBranch…" />
      </Field>
    </EditorModal>
  );
}

// ---------------------------------------------------------------------------
// Страница
// ---------------------------------------------------------------------------

export default function DeployPage() {
  const { content, update, editMode } = useApp();
  const confirm = useConfirm();
  const deploy = content.deploy ?? [];
  const [stepEditing, setStepEditing] = useState<{ sec: string; index: number } | null>(null);
  const [secEditing, setSecEditing] = useState<string | null>(null);

  const addSection = () => {
    const id = uid("dep");
    update((d) => {
      d.deploy.push({ id, icon: "FileText", title: "Новый раздел инструкции", steps: [{ title: "Новый шаг", text: "" }] });
    });
    setSecEditing(id);
  };

  const addStep = (secId: string) => {
    update((d) => {
      d.deploy.find((s) => s.id === secId)?.steps.push({ title: "Новый шаг", text: "" });
    });
  };

  const editingStep =
    stepEditing && deploy.find((s) => s.id === stepEditing.sec)?.steps[stepEditing.index];
  const editingSection = deploy.find((s) => s.id === secEditing);

  return (
    <div>
      <header className="grid-texture noise relative overflow-hidden bg-panel text-white">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[320px] w-[320px] rounded-full opacity-25"
          style={{ background: "radial-gradient(circle, var(--color-brand) 0%, transparent 65%)" }}
        />
        <div className="relative mx-auto max-w-4xl px-5 py-12 sm:px-8">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-onbrand">
                <Terminal size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-brand">
                  Для владельца пособия
                </div>
                <h1 className="font-display text-[clamp(1.4rem,3.4vw,2.1rem)] font-bold leading-tight">
                  Публикация на GitHub Pages
                </h1>
              </div>
              <GitBranch size={26} className="hidden shrink-0 text-white/20 sm:block" />
            </div>
            <p className="mt-4 max-w-2xl text-[13.5px] leading-relaxed text-white/60">
              GitHub Pages размещает сайт. Supabase хранит общую версию пособия и проверяет вход редактора.
              Тексты и оформление публикуются прямо из редактора.
            </p>
          </motion.div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        {deploy.map((sec, si) => (
          <Reveal key={sec.id} className="mb-14">
            <div className="flex items-center gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-panel text-brand">
                <Icon name={sec.icon} size={19} />
              </span>
              <h2 className="min-w-0 flex-1 font-display text-[clamp(1.05rem,2.4vw,1.45rem)] font-bold leading-tight">
                {sec.title}
              </h2>
              {editMode && (
                <EditBar
                  onEdit={() => setSecEditing(sec.id)}
                  onDown={() => update((d) => { const i = d.deploy.findIndex((x) => x.id === sec.id); if (i < d.deploy.length - 1) d.deploy = arr.move(d.deploy, i, 1); })}
                  onDelete={async () => {
                    const ok = await confirm({ title: "Удалить раздел инструкции?", text: sec.title, confirmLabel: "Удалить" });
                    if (ok) update((d) => { d.deploy = d.deploy.filter((x) => x.id !== sec.id); });
                  }}
                />
              )}
            </div>
            {sec.intro && <p className="mt-3 text-[13.5px] leading-relaxed text-ink/60">{sec.intro}</p>}

            <div className="relative mt-6">
              {sec.steps.length > 1 && <div className="absolute bottom-4 left-[15px] top-4 w-px bg-ink/12" />}
              {sec.steps.map((st, i) => (
                <Reveal key={i} delay={Math.min(i * 0.04, 0.2)}>
                  <div className="relative mb-4 flex gap-5">
                    <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-card font-mono text-[11.5px] font-bold text-ink shadow-card">
                      {i + 1}
                    </span>
                    <div
                      className={`min-w-0 flex-1 rounded-2xl border border-ink/10 bg-card p-5 shadow-card ${
                        editMode ? "outline-2 outline-dashed outline-brand-deep/30 outline-offset-4 hover:outline-brand-deep" : ""
                      }`}
                    >
                      {editMode && (
                        <div className="mb-3 flex justify-end">
                          <EditBar
                            onEdit={() => setStepEditing({ sec: sec.id, index: i })}
                            onUp={i > 0 ? () => update((d) => { d.deploy[si].steps = arr.move(d.deploy[si].steps, i, -1); }) : undefined}
                            onDown={
                              i < sec.steps.length - 1
                                ? () => update((d) => { d.deploy[si].steps = arr.move(d.deploy[si].steps, i, 1); })
                                : undefined
                            }
                            onDelete={async () => {
                              const ok = await confirm({ title: "Удалить шаг?", text: st.title, confirmLabel: "Удалить" });
                              if (ok) update((d) => { d.deploy[si].steps.splice(i, 1); });
                            }}
                          />
                        </div>
                      )}
                      <h3 className="text-[15px] font-bold leading-snug text-ink">{st.title}</h3>
                      {st.text && <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/70">{st.text}</p>}
                      {st.list && st.list.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {st.list.map((li, k) => (
                            <li key={k} className="flex gap-2.5 text-[13px] leading-relaxed text-ink/70">
                              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-brand-deep" />
                              <span>{li}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {st.code && <CodeBlock lang={st.code.lang} code={st.code.body} />}
                      {st.tip && <Tip>{st.tip}</Tip>}
                      {st.warn && <Warn>{st.warn}</Warn>}
                      {st.note && <p className="mt-3 text-[12.5px] italic text-ink/55">{st.note}</p>}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {editMode && (
              <button
                type="button"
                onClick={() => addStep(sec.id)}
                className="ml-13 flex items-center gap-2 rounded-xl border border-dashed border-ink/20 px-4 py-2.5 text-[12.5px] font-semibold text-ink/55 transition-colors hover:border-brand-deep hover:bg-brand/15 hover:text-ink"
              >
                <Plus size={14} />
                Добавить шаг
              </button>
            )}
          </Reveal>
        ))}

        {editMode && (
          <button
            type="button"
            onClick={addSection}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-card/60 py-4 text-[13px] font-bold text-ink/60 transition-all hover:border-brand-deep hover:bg-brand/15 hover:text-ink"
          >
            <Plus size={16} />
            Добавить раздел инструкции
          </button>
        )}

        <div className="mt-12">
          <SectionLabel>Пособие готово к публикации</SectionLabel>
        </div>
      </div>

      {stepEditing && editingStep && (
        <DeployStepEditor
          step={editingStep}
          subtitle={`шаг ${stepEditing.index + 1}`}
          onClose={() => setStepEditing(null)}
          onSave={(s) => {
            update((d) => {
              const sec = d.deploy.find((x) => x.id === stepEditing.sec);
              if (sec) sec.steps[stepEditing.index] = s;
            });
            setStepEditing(null);
          }}
        />
      )}
      {editingSection && (
        <DeploySectionEditor
          section={editingSection}
          onClose={() => setSecEditing(null)}
          onSave={(patch) => {
            update((d) => {
              const sec = d.deploy.find((x) => x.id === editingSection.id);
              if (sec) Object.assign(sec, patch);
            });
            setSecEditing(null);
          }}
        />
      )}
    </div>
  );
}

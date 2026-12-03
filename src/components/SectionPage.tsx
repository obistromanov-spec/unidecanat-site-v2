import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, ListChecks, Flag, Pencil } from "lucide-react";
import type { Section } from "../data/content";
import { useApp } from "../store/app";
import { ops, uid } from "../store/ops";
import MockWindow from "./MockWindow";
import { Icon, Reveal, Kbd, Tip, Warn, SectionLabel } from "./ui";
import { AddBlockButton, EditBar } from "./editor/EditBar";
import { useConfirm } from "./editor/EditorModal";
import { BlockEditor, MockEditor, SectionEditor, StepEditor } from "./editor/editors";

interface Props {
  section: Section;
  read: string[];
  onNavigate: (page: string) => void;
  onToggleRead: (id: string) => void;
  autoEdit: string | null;
  onAutoEditDone: () => void;
}

export default function SectionPage({ section, read, onNavigate, onToggleRead, autoEdit, onAutoEditDone }: Props) {
  const { content, update, editMode } = useApp();
  const { mocks } = content;
  const confirm = useConfirm();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  const [sectionEditing, setSectionEditing] = useState(false);
  const [blockEditing, setBlockEditing] = useState<string | null>(null);
  const [stepEditing, setStepEditing] = useState<{ blockId: string; index: number } | null>(null);
  const [mockEditing, setMockEditing] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [section.id]);

  useEffect(() => {
    if (autoEdit === section.id && editMode) {
      setSectionEditing(true);
      onAutoEditDone();
    }
  }, [autoEdit, section.id, editMode, onAutoEditDone]);

  const sections = content.sections;
  const idx = sections.findIndex((s) => s.id === section.id);
  const prev = sections[idx - 1];
  const next = sections[idx + 1];
  const done = read.includes(section.id);
  const hot = section.level === "ключевой раздел";

  const editingBlock = section.blocks.find((b) => b.id === blockEditing);
  const editingStep =
    stepEditing && section.blocks.find((b) => b.id === stepEditing.blockId)?.steps[stepEditing.index];

  const deleteBlock = async (id: string, title: string) => {
    const ok = await confirm({
      title: "Удалить блок?",
      text: `Блок «${title}» и все его шаги будут удалены безвозвратно.`,
      confirmLabel: "Удалить блок",
    });
    if (ok) update((d) => ops.deleteBlock(d, section.id, id));
  };

  const deleteStep = async (blockId: string, index: number, title: string) => {
    const ok = await confirm({
      title: "Удалить шаг?",
      text: `Шаг «${title}» будет удалён безвозвратно.`,
      confirmLabel: "Удалить",
    });
    if (ok) update((d) => ops.deleteStep(d, section.id, blockId, index));
  };

  const addBlock = () => {
    const id = uid("blk");
    update((d) => ops.addBlock(d, section.id, id));
    setBlockEditing(id);
  };

  const topicId = (id: string) => `topic-${section.id}-${id}`;

  return (
    <div>
      {/* progress bar */}
      <motion.div
        className="fixed left-0 right-0 top-0 z-40 h-1 origin-left bg-brand lg:left-[300px]"
        style={{ scaleX }}
      />

      {/* header */}
      <header className="grid-texture noise relative overflow-hidden bg-panel text-white">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full opacity-20"
          style={{ background: "radial-gradient(circle, #ffc61a 0%, transparent 65%)" }}
        />
        <div className="relative mx-auto max-w-4xl px-5 pb-12 pt-12 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-brand px-2.5 py-1 font-mono text-[11px] font-bold text-onbrand">
                {section.num}
              </span>
              <span className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/60">
                <Clock size={11} /> {section.minutes} мин
              </span>
              <span className="flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/60">
                <ListChecks size={11} /> Темы: {section.blocks.length}
              </span>
              {hot && (
                <span className="rounded-lg bg-brand/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand ring-1 ring-brand/40">
                  ключевой раздел
                </span>
              )}
              {editMode && (
                <div className="ml-auto">
                  <EditBar label="Раздел" onEdit={() => setSectionEditing(true)} />
                </div>
              )}
            </div>

            <div className="mt-7 flex items-start gap-4 sm:gap-6">
              <span className="mt-1 hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-onbrand sm:flex">
                <Icon name={section.icon} size={26} />
              </span>
              <div>
                <h1 className="font-display text-[clamp(1.6rem,4vw,2.6rem)] font-bold leading-[1.1] tracking-tight">
                  {section.title}
                </h1>
                <p className="mt-2 text-[14px] text-white/55">{section.tagline}</p>
              </div>
            </div>

            <p className="mt-7 max-w-2xl border-l-2 border-brand pl-5 text-[14.5px] leading-relaxed text-white/70">
              {section.intro}
            </p>
          </motion.div>
        </div>
      </header>

      {/* content */}
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        {section.blocks.length > 4 && (
          <nav aria-label="Темы раздела" className="mb-12 rounded-2xl border border-ink/10 bg-card px-5 py-4 shadow-card sm:px-6">
            <h2 className="font-display text-base font-bold text-ink">Темы раздела</h2>
            <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {section.blocks.map((block) => (
                <li key={block.id}>
                  <button type="button" className="rounded px-1 py-1.5 text-left text-sm text-ink/80 hover:bg-brand/15"
                    onClick={() => {
                      const heading = document.getElementById(topicId(block.id));
                      heading?.scrollIntoView();
                      heading?.focus({ preventScroll: true });
                    }}>
                    {block.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {section.blocks.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink/20 p-8 text-center text-[13.5px] text-ink/50">
            В этом разделе пока нет блоков. Добавьте первый — кнопка ниже.
          </p>
        )}

        {section.blocks.map((block, bi) => (
          <Reveal key={block.id} className="mb-16">
            {/* block heading */}
            <div className="flex items-center gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-panel font-mono text-[12px] font-bold text-brand">
                {section.num}.{bi + 1}
              </span>
              <h2 id={topicId(block.id)} tabIndex={-1}
                className={`min-w-0 flex-1 font-display text-[clamp(1.1rem,2.4vw,1.5rem)] font-bold leading-tight ${editMode ? "scroll-mt-64" : "scroll-mt-24"}`}>
                {block.title}
              </h2>
              {editMode && (
                <EditBar
                  onEdit={() => setBlockEditing(block.id)}
                  onUp={bi > 0 ? () => update((d) => ops.moveBlock(d, section.id, block.id, -1)) : undefined}
                  onDown={
                    bi < section.blocks.length - 1
                      ? () => update((d) => ops.moveBlock(d, section.id, block.id, 1))
                      : undefined
                  }
                  onDelete={() => deleteBlock(block.id, block.title)}
                />
              )}
            </div>
            {block.intro && (
              <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-ink/60">{block.intro}</p>
            )}

            {/* steps timeline */}
            <div className="relative mt-7">
              {block.steps.length > 0 && (
                <div className="absolute bottom-4 left-[15px] top-4 w-px bg-ink/12" />
              )}
              {block.steps.map((step, si) => (
                <Reveal key={si} delay={Math.min(si * 0.04, 0.2)}>
                  <div className="relative mb-5 flex gap-5">
                    <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/15 bg-card font-mono text-[11.5px] font-bold text-ink shadow-sm">
                      {si + 1}
                    </span>
                    <div
                      className={`min-w-0 flex-1 rounded-2xl border border-ink/10 bg-card p-5 shadow-card ${
                        editMode ? "outline-2 outline-dashed outline-brand-deep/30 outline-offset-4 hover:outline-brand-deep" : ""
                      }`}
                    >
                      {editMode && (
                        <div className="mb-3 flex justify-end">
                          <EditBar
                            onEdit={() => setStepEditing({ blockId: block.id, index: si })}
                            onUp={
                              si > 0
                                ? () => update((d) => ops.moveStep(d, section.id, block.id, si, -1))
                                : undefined
                            }
                            onDown={
                              si < block.steps.length - 1
                                ? () => update((d) => ops.moveStep(d, section.id, block.id, si, 1))
                                : undefined
                            }
                            onDelete={() => deleteStep(block.id, si, step.title)}
                          />
                        </div>
                      )}
                      <h3 className="text-[15px] font-bold leading-snug text-ink">{step.title}</h3>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/70">{step.text}</p>
                      {step.kbd && (
                        <div className="mt-3">
                          <Kbd keys={step.kbd} />
                        </div>
                      )}
                      {step.tip && <Tip>{step.tip}</Tip>}
                      {step.warn && <Warn>{step.warn}</Warn>}
                      {step.mock && mocks[step.mock] && (
                        <div className="relative">
                          <MockWindow spec={mocks[step.mock]} />
                          {editMode && (
                            <button
                              type="button"
                              onClick={() => setMockEditing(step.mock!)}
                              className="absolute right-2 top-2 z-10 flex items-center gap-1.5 rounded-xl bg-panel px-2.5 py-1.5 text-[11px] font-bold text-brand shadow-lift transition-colors hover:bg-panel-3"
                            >
                              <Pencil size={11} />
                              {mocks[step.mock].screenshot ? "Скриншот" : "Макет"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="pl-13">
              <AddBlockButton
                onClick={() => update((d) => ops.addStep(d, section.id, block.id, block.steps.length - 1))}
                label="Добавить шаг в этот блок"
              />
            </div>
          </Reveal>
        ))}

        <AddBlockButton onClick={addBlock} label="Добавить блок (новую тему)" />

        {/* mark as read */}
        <Reveal className="mt-12">
          <div
            className={`flex flex-col items-center gap-4 rounded-2xl border p-8 text-center ${
              done ? "border-brand-deep/40 bg-brand/15" : "border-ink/10 bg-card"
            } shadow-card`}
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full ${
                done ? "bg-brand text-onbrand" : "bg-ink/[0.06] text-ink/40"
              }`}
            >
              <Flag size={20} />
            </span>
            <div>
              <p className="font-display text-[15px] font-bold">
                {done ? "Раздел изучен — отлично!" : "Дочитали до конца?"}
              </p>
              <p className="mt-1 text-[12.5px] text-ink/55">
                {done
                  ? "Отметка сохранена. Можно двигаться дальше или повторить позже."
                  : "Отметьте раздел как изученный — прогресс сохранится в браузере."}
              </p>
            </div>
            <button
              onClick={() => onToggleRead(section.id)}
              className={`flex items-center gap-2 rounded-xl px-6 py-3 text-[13.5px] font-bold transition-all ${
                done
                  ? "border border-ink/15 bg-card text-ink hover:bg-paper"
                  : "bg-panel text-white hover:bg-panel-3 hover:shadow-lift"
              }`}
            >
              <CheckCircle2 size={16} />
              {done ? "Снять отметку" : "Отметить как изученный"}
            </button>
          </div>
        </Reveal>

        {/* prev / next */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <button
              onClick={() => onNavigate(prev.id)}
              className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-card p-5 text-left shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <ArrowLeft size={18} className="shrink-0 text-ink/40 transition-transform group-hover:-translate-x-1" />
              <span>
                <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                  Назад · {prev.num}
                </span>
                <span className="block font-display text-[13.5px] font-bold">{prev.title}</span>
              </span>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}
          {next ? (
            <button
              onClick={() => onNavigate(next.id)}
              className="group flex items-center justify-end gap-4 rounded-2xl bg-panel p-5 text-right text-white shadow-lift transition-all hover:-translate-y-0.5"
            >
              <span>
                <span className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/45">
                  Дальше · {next.num}
                </span>
                <span className="block font-display text-[13.5px] font-bold text-brand">{next.title}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-brand transition-transform group-hover:translate-x-1" />
            </button>
          ) : (
            <button
              onClick={() => onNavigate("quiz")}
              className="group flex items-center justify-end gap-4 rounded-2xl bg-brand p-5 text-right text-onbrand shadow-lift transition-all hover:-translate-y-0.5"
            >
              <span>
                <span className="block text-[10.5px] font-bold uppercase tracking-[0.16em] text-ink/55">
                  Финишная прямая
                </span>
                <span className="block font-display text-[13.5px] font-bold">Пройти тест</span>
              </span>
              <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" />
            </button>
          )}
        </div>

        <div className="mt-12">
          <SectionLabel>Конец раздела {section.num}</SectionLabel>
        </div>
      </div>

      {/* ------------------------------ РЕДАКТОРЫ ------------------------------ */}
      {sectionEditing && (
        <SectionEditor
          section={section}
          onClose={() => setSectionEditing(false)}
          onSave={(patch) => {
            update((d) => ops.updateSection(d, section.id, patch));
            setSectionEditing(false);
          }}
        />
      )}

      {editingBlock && (
        <BlockEditor
          block={editingBlock}
          subtitle={`${section.title} · блок ${section.blocks.indexOf(editingBlock) + 1}`}
          onClose={() => setBlockEditing(null)}
          onSave={(b) => {
            update((d) =>
              ops.updateBlock(d, section.id, editingBlock.id, {
                title: b.title,
                intro: b.intro,
                steps: b.steps,
              })
            );
            setBlockEditing(null);
          }}
        />
      )}

      {stepEditing && editingStep && (
        <StepEditor
          step={editingStep}
          subtitle={`${section.title} · шаг ${stepEditing.index + 1}`}
          onClose={() => setStepEditing(null)}
          onSave={(s) => {
            update((d) => ops.updateStep(d, section.id, stepEditing.blockId, stepEditing.index, s));
            setStepEditing(null);
          }}
        />
      )}

      {mockEditing && <MockEditor mockKey={mockEditing} onClose={() => setMockEditing(null)} />}
    </div>
  );
}

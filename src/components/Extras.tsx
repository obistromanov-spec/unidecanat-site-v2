import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  ChevronDown,
  RotateCcw,
  Check,
  Trophy,
  ArrowRight,
  BookMarked,
  Keyboard,
  MessageCircleQuestion,
  ListChecks,
  Target,
  Printer,
  Plus,
} from "lucide-react";
import { useApp } from "../store/app";
import { ops } from "../store/ops";
import type { FaqItem, GlossaryTerm, Hotkey, QuizQ } from "../data/content";
import { Reveal, Kbd, SectionLabel } from "./ui";
import { EditBar } from "./editor/EditBar";
import { useConfirm } from "./editor/EditorModal";
import {
  ChecklistEditor,
  FaqEditor,
  GlossaryEditor,
  HotkeyEditor,
  QuizEditor,
  ServiceEditor,
} from "./editor/editors";

// ---------------------------------------------------------------------------
// Общая шапка сервисной страницы
// ---------------------------------------------------------------------------

function PageHead({
  icon: Ic,
  kicker,
  title,
  desc,
  onEdit,
}: {
  icon: typeof BookMarked;
  kicker: string;
  title: string;
  desc: string;
  onEdit?: () => void;
}) {
  return (
    <header className="grid-texture noise relative overflow-hidden bg-panel text-white">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-[300px] w-[300px] rounded-full opacity-20"
        style={{ background: "radial-gradient(circle, #ffc61a 0%, transparent 65%)" }}
      />
      <div className="relative mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-onbrand">
              <Ic size={22} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-brand">{kicker}</div>
              <h1 className="font-display text-[clamp(1.4rem,3.4vw,2.1rem)] font-bold leading-tight">{title}</h1>
            </div>
            {onEdit && (
              <div className="shrink-0">
                <EditBar label="Страница" onEdit={onEdit} />
              </div>
            )}
          </div>
          <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-white/60">{desc}</p>
        </motion.div>
      </div>
    </header>
  );
}

/** Кнопка «Добавить …» в шапке сервисной страницы (только в режиме редактирования). */
function AddItemButton({ onClick, label }: { onClick: () => void; label: string }) {
  const { editMode } = useApp();
  if (!editMode) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-6 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-card/60 py-4 text-[13px] font-bold text-ink/60 transition-all hover:border-brand-deep hover:bg-brand/15 hover:text-ink"
    >
      <Plus size={16} />
      {label}
    </button>
  );
}

/** Редактор заголовка/описания сервисной страницы. */
function useServiceEditor(id: string) {
  const { content, update } = useApp();
  const [open, setOpen] = useState(false);
  const service = content.services.find((s) => s.id === id);
  const editor = open && service ? (
    <ServiceEditor
      value={service}
      onClose={() => setOpen(false)}
      onSave={(v) => {
        update((d) =>
          ops.list(d, "services", (a) => {
            const i = a.findIndex((x) => x.id === v.id);
            if (i >= 0) a[i] = v;
          })
        );
        setOpen(false);
      }}
    />
  ) : null;
  return { openEditor: () => setOpen(true), editor };
}

// ---------------------------------------------------------------------------
// ГЛОССАРИЙ
// ---------------------------------------------------------------------------

export function GlossaryPage() {
  const { content, update, editMode } = useApp();
  const confirm = useConfirm();
  const { glossary } = content;
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<number | null>(null);
  const { openEditor, editor } = useServiceEditor("glossary");

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = glossary
      .map((g, i) => ({ g, i }))
      .sort((a, b) => a.g.term.localeCompare(b.g.term, "ru"));
    if (!s) return list;
    return list.filter(
      ({ g }) => g.term.toLowerCase().includes(s) || g.def.toLowerCase().includes(s)
    );
  }, [glossary, q]);

  const save = (v: GlossaryTerm, index: number | null) => {
    update((d) =>
      ops.list(d, "glossary", (a) => {
        if (index === null) a.push(v);
        else a[index] = v;
      })
    );
    setEditing(null);
  };

  const remove = async (index: number, term: string) => {
    const ok = await confirm({
      title: "Удалить термин?",
      text: `Термин «${term}» будет удалён.`,
      confirmLabel: "Удалить",
    });
    if (ok) update((d) => ops.list(d, "glossary", (a) => a.splice(index, 1)));
  };

  return (
    <div>
      <PageHead
        icon={BookMarked}
        kicker="Сервис"
        title={content.services.find((s) => s.id === "glossary")?.title ?? "Глоссарий"}
        desc={
          content.services.find((s) => s.id === "glossary")?.desc ??
          "Термины, без которых в 1С:Университет ПРОФ никуда."
        }
        onEdit={editMode ? openEditor : undefined}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-card px-4 shadow-card">
          <Search size={16} className="shrink-0 text-ink/35" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Найти термин… например, «проведение»"
            className="w-full bg-transparent py-3.5 text-[14px] outline-none placeholder:text-ink/35"
          />
        </div>

        <div className="mt-6">
          <AddItemButton onClick={() => setEditing(-1)} label="Добавить термин" />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {items.map(({ g, i }) => (
            <Reveal key={`${g.term}-${i}`} delay={Math.min(i * 0.03, 0.2)}>
              <div className="relative h-full rounded-2xl border border-ink/10 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rotate-45 bg-brand-deep" />
                  <h3 className="font-display text-[14px] font-bold">{g.term}</h3>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-ink/65">{g.def}</p>
                {editMode && (
                  <div className="absolute -top-3 right-2 z-20">
                    <EditBar onEdit={() => setEditing(i)} onDelete={() => remove(i, g.term)} />
                  </div>
                )}
              </div>
            </Reveal>
          ))}
        </div>
        {items.length === 0 && (
          <p className="py-10 text-center text-[13px] text-ink/45">Термин не найден — попробуйте иначе.</p>
        )}
      </div>

      {editing !== null && (
        <GlossaryEditor
          value={glossary[editing] ?? { term: "", def: "" }}
          onClose={() => setEditing(null)}
          onSave={(v) => save(v, editing === -1 ? null : editing)}
        />
      )}
      {editor}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ШПАРГАЛКА ПО КЛАВИШАМ
// ---------------------------------------------------------------------------

export function HotkeysPage() {
  const { content, update, editMode } = useApp();
  const confirm = useConfirm();
  const { hotkeys } = content;
  const [editing, setEditing] = useState<number | null>(null);
  const { openEditor, editor } = useServiceEditor("hotkeys");

  const save = (v: Hotkey, index: number | null) => {
    update((d) =>
      ops.list(d, "hotkeys", (a) => {
        if (index === null) a.push(v);
        else a[index] = v;
      })
    );
    setEditing(null);
  };

  const remove = async (index: number) => {
    const ok = await confirm({
      title: "Удалить комбинацию?",
      text: `Строка «${hotkeys[index].keys.join(" + ")}» будет удалена.`,
      confirmLabel: "Удалить",
    });
    if (ok) update((d) => ops.list(d, "hotkeys", (a) => a.splice(index, 1)));
  };

  return (
    <div>
      <PageHead
        icon={Keyboard}
        kicker="Сервис"
        title={content.services.find((s) => s.id === "hotkeys")?.title ?? "Шпаргалка по клавишам"}
        desc={
          content.services.find((s) => s.id === "hotkeys")?.desc ??
          "Комбинации, которые превращают час работы в двадцать минут."
        }
        onEdit={editMode ? openEditor : undefined}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <AddItemButton onClick={() => setEditing(-1)} label="Добавить комбинацию" />
        <Reveal>
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-card shadow-card">
            {hotkeys.map((h, i) => (
              <div
                key={i}
                className={`flex items-center justify-between gap-4 px-5 py-3.5 ${i % 2 ? "bg-paper/70" : "bg-card"} ${
                  i ? "border-t border-ink/8" : ""
                }`}
              >
                <span className="text-[13.5px] text-ink/75">{h.action}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <Kbd keys={h.keys} />
                  {editMode && <EditBar onEdit={() => setEditing(i)} onDelete={() => remove(i)} />}
                </span>
              </div>
            ))}
            {hotkeys.length === 0 && (
              <p className="p-8 text-center text-[13px] text-ink/45">Список пуст — добавьте первую комбинацию.</p>
            )}
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <button
            onClick={() => window.print()}
            className="mt-6 flex items-center gap-2 rounded-xl bg-panel px-5 py-3 text-[13px] font-bold text-white transition-colors hover:bg-panel-3"
          >
            <Printer size={15} />
            Распечатать шпаргалку
          </button>
        </Reveal>
      </div>

      {editing !== null && (
        <HotkeyEditor
          value={hotkeys[editing] ?? { keys: [], action: "" }}
          onClose={() => setEditing(null)}
          onSave={(v) => save(v, editing === -1 ? null : editing)}
        />
      )}
      {editor}
    </div>
  );
}

// ---------------------------------------------------------------------------
// FAQ
// ---------------------------------------------------------------------------

export function FaqPage() {
  const { content, update, editMode } = useApp();
  const confirm = useConfirm();
  const { faq } = content;
  const [open, setOpen] = useState<number | null>(0);
  const [editing, setEditing] = useState<number | null>(null);
  const { openEditor, editor } = useServiceEditor("faq");

  const save = (v: FaqItem, index: number | null) => {
    update((d) =>
      ops.list(d, "faq", (a) => {
        if (index === null) a.push(v);
        else a[index] = v;
      })
    );
    setEditing(null);
  };

  const remove = async (index: number) => {
    const ok = await confirm({
      title: "Удалить вопрос?",
      text: "Вопрос и ответ будут удалены безвозвратно.",
      confirmLabel: "Удалить",
    });
    if (ok) {
      update((d) => ops.list(d, "faq", (a) => a.splice(index, 1)));
      setOpen(null);
    }
  };

  return (
    <div>
      <PageHead
        icon={MessageCircleQuestion}
        kicker="Сервис"
        title={content.services.find((s) => s.id === "faq")?.title ?? "Частые вопросы"}
        desc={
          content.services.find((s) => s.id === "faq")?.desc ??
          "Ситуации, с которыми сталкивается каждый новый специалист деканата."
        }
        onEdit={editMode ? openEditor : undefined}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <AddItemButton onClick={() => setEditing(-1)} label="Добавить вопрос" />
        <div className="space-y-3">
          {faq.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={i} delay={Math.min(i * 0.03, 0.15)}>
                <div
                  className={`overflow-hidden rounded-2xl border shadow-card transition-colors ${
                    isOpen ? "border-ink/20 bg-card" : "border-ink/10 bg-card"
                  }`}
                >
                  {editMode && (
                    <div className="flex justify-end border-b border-ink/8 bg-paper/60 px-3 py-2">
                      <EditBar onEdit={() => setEditing(i)} onDelete={() => remove(i)} />
                    </div>
                  )}
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center gap-4 px-5 py-4 text-left"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold transition-colors ${
                        isOpen ? "bg-brand text-onbrand" : "bg-ink/[0.06] text-ink/50"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[14px] font-semibold leading-snug text-ink">{f.q}</span>
                    <ChevronDown
                      size={17}
                      className={`shrink-0 text-ink/40 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <div className="border-t border-ink/8 px-5 py-4 pl-16">
                          <p className="text-[13.5px] leading-relaxed text-ink/70">{f.a}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
          {faq.length === 0 && (
            <p className="p-8 text-center text-[13px] text-ink/45">Вопросов пока нет — добавьте первый.</p>
          )}
        </div>
      </div>

      {editing !== null && (
        <FaqEditor
          value={faq[editing] ?? { q: "", a: "" }}
          onClose={() => setEditing(null)}
          onSave={(v) => save(v, editing === -1 ? null : editing)}
        />
      )}
      {editor}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ЧЕК-ЛИСТ ПЕРВОЙ НЕДЕЛИ
// ---------------------------------------------------------------------------

export function ChecklistPage({
  checked,
  onToggle,
  onReset,
}: {
  checked: number[];
  onToggle: (i: number) => void;
  onReset: () => void;
}) {
  const { content, update, editMode } = useApp();
  const confirm = useConfirm();
  const { checklist } = content;
  const [listEditing, setListEditing] = useState(false);
  const { openEditor, editor } = useServiceEditor("checklist");

  const pct = checklist.length ? Math.round((checked.length / checklist.length) * 100) : 0;

  const remove = async (i: number) => {
    const ok = await confirm({
      title: "Удалить пункт?",
      text: `Пункт «${checklist[i]}» будет удалён.`,
      confirmLabel: "Удалить",
    });
    if (ok) update((d) => ops.list(d, "checklist", (a) => a.splice(i, 1)));
  };

  return (
    <div>
      <PageHead
        icon={ListChecks}
        kicker="Сервис"
        title={content.services.find((s) => s.id === "checklist")?.title ?? "Чек-лист первой недели"}
        desc={
          content.services.find((s) => s.id === "checklist")?.desc ??
          "Конкретные дела, после которых система перестанет быть страшной."
        }
        onEdit={editMode ? openEditor : undefined}
      />
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <Reveal>
          <div className="rounded-2xl border border-ink/10 bg-card p-6 shadow-card">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="font-display text-[14px] font-bold">Прогресс недели</span>
              <span className="font-mono text-[12px] font-bold text-ink/60">
                {checked.length}/{checklist.length} · {pct}%
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-ink/8">
              <motion.div
                className="h-full rounded-full bg-brand"
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            {pct === 100 && checklist.length > 0 && (
              <p className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-ink">
                <Trophy size={15} className="text-brand-deep" />
                Неделя прожита не зря — вы готовы к самостоятельной работе!
              </p>
            )}
          </div>
        </Reveal>

        {editMode && (
          <div className="mt-6 flex justify-end">
            <EditBar label={`${checklist.length} пунктов`} editLabel="Редактировать список" onEdit={() => setListEditing(true)} />
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          {checklist.map((item, i) => {
            const on = checked.includes(i);
            return (
              <Reveal key={i} delay={Math.min(i * 0.03, 0.2)}>
                <div
                  className={`flex items-center gap-3 rounded-2xl border p-4 transition-all ${
                    on
                      ? "border-brand-deep/40 bg-brand/15"
                      : "border-ink/10 bg-card shadow-card hover:-translate-y-0.5 hover:shadow-lift"
                  }`}
                >
                  <button onClick={() => onToggle(i)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                        on ? "border-brand-deep bg-brand text-onbrand" : "border-ink/20 bg-card"
                      }`}
                    >
                      {on && <Check size={14} strokeWidth={3.2} />}
                    </span>
                    <span
                      className={`text-[13.5px] leading-snug ${
                        on ? "font-semibold text-ink line-through decoration-ink/30" : "text-ink/80"
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                  <span className="font-mono text-[10px] font-bold text-ink/25">{String(i + 1).padStart(2, "0")}</span>
                  {editMode && <EditBar onEdit={() => setListEditing(true)} onDelete={() => remove(i)} />}
                </div>
              </Reveal>
            );
          })}
          {checklist.length === 0 && (
            <p className="p-8 text-center text-[13px] text-ink/45">Пунктов пока нет — добавьте первый.</p>
          )}
        </div>

        <Reveal delay={0.1}>
          <button
            onClick={onReset}
            className="mt-6 flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-2.5 text-[12.5px] font-semibold text-ink/60 transition-colors hover:bg-white"
          >
            <RotateCcw size={13} />
            Сбросить отметки
          </button>
        </Reveal>
      </div>

      {listEditing && (
        <ChecklistEditor
          value={checklist}
          onClose={() => setListEditing(false)}
          onSave={(v) => {
            update((d) => {
              d.checklist = v;
            });
            setListEditing(false);
          }}
        />
      )}
      {editor}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ТЕСТ ДЛЯ САМОПРОВЕРКИ
// ---------------------------------------------------------------------------

export function QuizPage() {
  const { content, update, editMode } = useApp();
  const confirm = useConfirm();
  const { quiz } = content;
  const { openEditor, editor } = useServiceEditor("quiz");

  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);

  const safeStep = Math.min(step, Math.max(0, quiz.length - 1));
  const q = quiz[safeStep];

  const pick = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
  };

  const nextStep = () => {
    if (safeStep + 1 >= quiz.length) setFinished(true);
    else {
      setStep(safeStep + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const save = (v: QuizQ, index: number | null) => {
    update((d) =>
      ops.list(d, "quiz", (a) => {
        if (index === null) a.push(v);
        else a[index] = v;
      })
    );
    setEditing(null);
  };

  const remove = async (index: number) => {
    const ok = await confirm({
      title: "Удалить вопрос?",
      text: "Вопрос и варианты ответа будут удалены безвозвратно.",
      confirmLabel: "Удалить",
    });
    if (ok) {
      update((d) => ops.list(d, "quiz", (a) => a.splice(index, 1)));
      restart();
    }
  };

  const verdict =
    score === quiz.length
      ? "Идеально. Можно смело садиться за рабочую базу."
      : score >= quiz.length - 2
        ? "Отлично. Пара неточностей — загляните в нужные разделы."
        : score >= 4
          ? "Неплохо, но пройдите ещё раз разделы «Приказы» и «Ведомости»."
          : "Стоит повторить пособие с начала — и всё встанет на места.";

  return (
    <div>
      <PageHead
        icon={Target}
        kicker="Сервис"
        title={content.services.find((s) => s.id === "quiz")?.title ?? "Тест для самопроверки"}
        desc={
          content.services.find((s) => s.id === "quiz")?.desc ??
          "Вопросы из реальной практики деканата. Без оценок в зачётку — только вы и система."
        }
        onEdit={editMode ? openEditor : undefined}
      />
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8">
        {/* банк вопросов в режиме редактирования */}
        {editMode && (
          <div className="mb-8">
            <div className="mb-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-ink/45">
              Банк вопросов ({quiz.length})
            </div>
            <div className="space-y-2">
              {quiz.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl border border-ink/10 bg-card px-3.5 py-2.5 shadow-card"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-panel font-mono text-[10px] font-bold text-brand">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{item.q}</span>
                  <EditBar onEdit={() => setEditing(i)} onDelete={() => remove(i)} />
                </div>
              ))}
            </div>
            <div className="mt-3">
              <AddItemButton onClick={() => setEditing(-1)} label="Добавить вопрос" />
            </div>
          </div>
        )}

        {quiz.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink/20 p-8 text-center text-[13.5px] text-ink/50">
            В тесте пока нет вопросов. Включите режим редактирования и добавьте первый.
          </p>
        ) : !finished ? (
          <Reveal>
            <div className="rounded-2xl border border-ink/10 bg-card p-6 shadow-card sm:p-8">
              <div className="mb-6 flex items-center gap-1.5">
                {quiz.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                      i < safeStep ? "bg-brand" : i === safeStep ? "bg-panel" : "bg-ink/10"
                    }`}
                  />
                ))}
              </div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink/40">
                Вопрос {safeStep + 1} из {quiz.length}
              </div>
              <h2 className="mt-3 font-display text-[clamp(1.05rem,2.4vw,1.4rem)] font-bold leading-snug">
                {q.q}
              </h2>

              <div className="mt-6 space-y-2.5">
                {q.options.map((opt, i) => {
                  const isPicked = picked === i;
                  const isRight = picked !== null && i === q.answer;
                  const isWrong = isPicked && i !== q.answer;
                  return (
                    <button
                      key={i}
                      onClick={() => pick(i)}
                      disabled={picked !== null}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[13.5px] transition-all ${
                        isRight
                          ? "border-green-600/50 bg-green-50 font-semibold text-green-950"
                          : isWrong
                            ? "border-red-500/50 bg-red-50 text-red-950"
                            : picked !== null
                              ? "border-ink/8 bg-paper/50 text-ink/45"
                              : "border-ink/12 bg-card text-ink/80 hover:border-ink/30 hover:shadow-card"
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[10.5px] font-bold ${
                          isRight
                            ? "bg-green-600 text-white"
                            : isWrong
                              ? "bg-red-500 text-white"
                              : "bg-ink/[0.07] text-ink/50"
                        }`}
                      >
                        {isRight ? <Check size={13} strokeWidth={3} /> : String.fromCharCode(1040 + i)}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {picked !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 rounded-xl border border-brand-deep/30 bg-brand/15 px-4 py-3"
                  >
                    <p className="text-[13px] leading-relaxed text-ink/80">
                      <span className="mr-1.5 font-bold text-ink">
                        {picked === q.answer ? "Верно!" : "Не совсем."}
                      </span>
                      {q.why}
                    </p>
                    <button
                      onClick={nextStep}
                      className="mt-3 flex items-center gap-2 rounded-lg bg-panel px-4 py-2.5 text-[12.5px] font-bold text-white transition-colors hover:bg-panel-3"
                    >
                      {safeStep + 1 >= quiz.length ? "Показать результат" : "Следующий вопрос"}
                      <ArrowRight size={14} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <div className="rounded-2xl bg-panel p-8 text-center text-white shadow-lift sm:p-12">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-onbrand">
                <Trophy size={30} />
              </span>
              <div className="mt-6 font-display text-[clamp(2rem,6vw,3.2rem)] font-bold text-brand">
                {score} / {quiz.length}
              </div>
              <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-white/65">{verdict}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button
                  onClick={restart}
                  className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-[13.5px] font-bold text-onbrand transition-colors hover:bg-brand-2"
                >
                  <RotateCcw size={15} />
                  Пройти ещё раз
                </button>
              </div>
              <div className="mt-10">
                <SectionLabel dark>Конец пособия</SectionLabel>
              </div>
            </div>
          </Reveal>
        )}
      </div>

      {editing !== null && (
        <QuizEditor
          value={quiz[editing] ?? { q: "", options: ["", ""], answer: 0, why: "" }}
          onClose={() => setEditing(null)}
          onSave={(v) => save(v, editing === -1 ? null : editing)}
        />
      )}
      {editor}
    </div>
  );
}

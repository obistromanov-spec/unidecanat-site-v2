import { useEffect, useRef, useState } from "react";
import { Pencil, Plus } from "lucide-react";
import type {
  Block,
  FaqItem,
  FooterData,
  GlossaryTerm,
  HeroData,
  Hotkey,
  HowtoItem,
  MockField,
  MockLink,
  MockSpec,
  MockToolbarItem,
  PhilosophyData,
  QuizQ,
  Section,
  ServiceItem,
  Step,
} from "../../data/content";
import { EditorModal, useConfirm } from "./EditorModal";
import {
  AddButton,
  Field,
  IconPicker,
  NumberInput,
  ObjectList,
  RowButtons,
  SelectInput,
  StringList,
  TextArea,
  TextInput,
} from "./Fields";
import { useApp } from "../../store/app";
import { arr, blankMock, ops, uid } from "../../store/ops";
import { encodeScreenshot } from "../../store/screenshots";
import MockWindow from "../MockWindow";
import { ScreenshotField } from "./ScreenshotField";

// ===========================================================================
// ШАГ
// ===========================================================================

export function StepEditor({
  step,
  subtitle,
  onSave,
  onClose,
}: {
  step: Step;
  subtitle?: string;
  onSave: (s: Step) => void;
  onClose: () => void;
}) {
  const { content, update } = useApp();
  const [title, setTitle] = useState(step.title);
  const [text, setText] = useState(step.text);
  const [keys, setKeys] = useState<string[]>(step.kbd ?? []);
  const [tip, setTip] = useState(step.tip ?? "");
  const [warn, setWarn] = useState(step.warn ?? "");
  const [mock, setMock] = useState(step.mock ?? "");
  const [mockEditing, setMockEditing] = useState<string | null>(null);

  // если макет удалили — сбрасываем выбор
  useEffect(() => {
    if (mock && !content.mocks[mock]) setMock("");
  }, [content.mocks, mock]);

  const mockOptions = [
    { value: "", label: "Без макета" },
    ...Object.entries(content.mocks).map(([key, m]) => ({ value: key, label: m.title })),
  ];

  const createMock = () => {
    const key = uid("mock");
    update((d) => ops.setMock(d, key, blankMock()));
    setMock(key);
    setMockEditing(key);
  };

  const save = () => {
    const next: Step = { title: title.trim() || "Шаг без названия", text: text.trim() };
    const k = keys.map((x) => x.trim()).filter(Boolean);
    if (k.length) next.kbd = k;
    if (tip.trim()) next.tip = tip.trim();
    if (warn.trim()) next.warn = warn.trim();
    if (mock && content.mocks[mock]) next.mock = mock;
    onSave(next);
  };

  return (
    <>
      <EditorModal title="Редактирование шага" subtitle={subtitle} onClose={onClose} onSave={save}>
        <Field label="Заголовок шага" required>
          <TextInput value={title} onChange={setTitle} placeholder="Например: Проведите приказ" />
        </Field>
        <Field label="Текст шага" required hint="Что именно нужно сделать. Можно несколько предложений.">
          <TextArea value={text} onChange={setText} rows={4} />
        </Field>
        <Field label="Горячие клавиши" hint="Каждая клавиша — отдельная строка: Ctrl, Enter, F9…">
          <StringList
            values={keys}
            onChange={setKeys}
            placeholder="Ctrl"
            addLabel="Добавить клавишу"
          />
        </Field>
        <Field label="Совет" hint="Необязательно. Жёлтая подсказка под текстом шага.">
          <TextArea value={tip} onChange={setTip} rows={2} />
        </Field>
        <Field label="Важно" hint="Необязательно. Красное предупреждение о типичной ошибке.">
          <TextArea value={warn} onChange={setWarn} rows={2} />
        </Field>
        <Field label="Иллюстрация окна 1С" hint="В настройках макета можно вставить скриншот.">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex-1">
              <SelectInput value={mock} onChange={setMock} options={mockOptions} />
            </div>
            {mock ? (
              <button
                type="button"
                onClick={() => setMockEditing(mock)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-ink/15 px-3.5 py-2.5 text-[13px] font-semibold text-ink/70 transition-colors hover:bg-white"
              >
                <Pencil size={13} />
                Настроить макет
              </button>
            ) : (
              <button
                type="button"
                onClick={createMock}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-ink/15 px-3.5 py-2.5 text-[13px] font-semibold text-ink/70 transition-colors hover:bg-white"
              >
                <Plus size={14} />
                Создать макет
              </button>
            )}
          </div>
        </Field>
      </EditorModal>

      {mockEditing && <MockEditor mockKey={mockEditing} onClose={() => setMockEditing(null)} />}
    </>
  );
}

// ===========================================================================
// БЛОК (тема раздела)
// ===========================================================================

export function BlockEditor({
  block,
  subtitle,
  onSave,
  onClose,
}: {
  block: Block;
  subtitle?: string;
  onSave: (b: Block) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(block.title);
  const [intro, setIntro] = useState(block.intro ?? "");
  const [steps, setSteps] = useState<Step[]>(() => structuredClone(block.steps));
  const [stepEditing, setStepEditing] = useState<number | null>(null);
  const confirm = useConfirm();

  const save = () =>
    onSave({
      ...block,
      title: title.trim() || "Без названия",
      intro: intro.trim() || undefined,
      steps,
    });

  const removeStep = async (i: number) => {
    const ok = await confirm({
      title: "Удалить шаг?",
      text: `Шаг «${steps[i].title}» будет удалён безвозвратно.`,
      confirmLabel: "Удалить",
    });
    if (ok) setSteps((s) => arr.remove(s, i));
  };

  return (
    <>
      <EditorModal title="Редактирование блока" subtitle={subtitle} onClose={onClose} onSave={save}>
        <Field label="Название блока" required>
          <TextInput value={title} onChange={setTitle} placeholder="Например: Пошагово: приказ о зачислении" />
        </Field>
        <Field label="Вводный текст" hint="Необязательно. Показывается под заголовком блока.">
          <TextArea value={intro} onChange={setIntro} rows={2} />
        </Field>

        <Field label={`Шаги блока (${steps.length})`}>
          <div className="space-y-2">
            {steps.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 rounded-xl border border-ink/10 bg-card px-3 py-2"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-panel font-mono text-[10px] font-bold text-brand">
                  {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setStepEditing(i)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-[13px] font-semibold text-ink">{s.title}</span>
                  <span className="block truncate text-[11px] text-ink/45">{s.text}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStepEditing(i)}
                  className="rounded-lg bg-brand/40 p-1.5 text-onbrand transition-colors hover:bg-brand"
                  title="Редактировать шаг"
                >
                  <Pencil size={13} />
                </button>
                <RowButtons
                  index={i}
                  count={steps.length}
                  onMove={(dir) => setSteps((st) => arr.move(st, i, dir))}
                  onRemove={() => removeStep(i)}
                />
              </div>
            ))}
            <AddButton onClick={() => setSteps((s) => [...s, { title: "Новый шаг", text: "" }])} label="Добавить шаг" />
          </div>
        </Field>
      </EditorModal>

      {stepEditing !== null && steps[stepEditing] && (
        <StepEditor
          step={steps[stepEditing]}
          subtitle={`${title} · шаг ${stepEditing + 1}`}
          onClose={() => setStepEditing(null)}
          onSave={(s) => {
            setSteps((prev) => arr.set(prev, stepEditing, s));
            setStepEditing(null);
          }}
        />
      )}
    </>
  );
}

// ===========================================================================
// РАЗДЕЛ
// ===========================================================================

export function SectionEditor({
  section,
  onSave,
  onClose,
}: {
  section: Section;
  onSave: (patch: Partial<Section>) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(section.title);
  const [tagline, setTagline] = useState(section.tagline);
  const [intro, setIntro] = useState(section.intro);
  const [minutes, setMinutes] = useState(section.minutes);
  const [level, setLevel] = useState(section.level);
  const [icon, setIcon] = useState(section.icon);

  const save = () =>
    onSave({
      title: title.trim() || "Без названия",
      tagline: tagline.trim(),
      intro: intro.trim(),
      minutes: Math.max(1, minutes),
      level,
      icon,
    });

  return (
    <EditorModal title="Редактирование раздела" subtitle={`Раздел ${section.num}`} onClose={onClose} onSave={save}>
      <Field label="Название раздела" required>
        <TextInput value={title} onChange={setTitle} />
      </Field>
      <Field label="Краткое описание" hint="Показывается на карточке раздела и в шапке.">
        <TextInput value={tagline} onChange={setTagline} />
      </Field>
      <Field label="Вводный текст" hint="Абзац в шапке раздела.">
        <TextArea value={intro} onChange={setIntro} rows={4} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Время изучения, мин">
          <NumberInput value={minutes} onChange={setMinutes} min={1} />
        </Field>
        <Field label="Статус раздела">
          <SelectInput
            value={level}
            onChange={setLevel}
            options={[
              { value: "обязательно", label: "Обязательно" },
              { value: "ключевой раздел", label: "Ключевой раздел" },
              { value: "обзорно", label: "Обзорно" },
            ]}
          />
        </Field>
      </div>
      <Field label="Иконка раздела">
        <IconPicker value={icon} onChange={setIcon} />
      </Field>
    </EditorModal>
  );
}

// ===========================================================================
// МАКЕТ ОКНА 1С
// ===========================================================================

type Table = NonNullable<MockSpec["table"]>;

function TableEditor({ table, onChange }: { table: Table; onChange: (t: Table) => void }) {
  const fit = (row: string[], n: number) => {
    const r = [...row];
    while (r.length < n) r.push("");
    return r.slice(0, n);
  };

  const setColumns = (columns: string[]) =>
    onChange({
      ...table,
      columns,
      rows: table.rows.map((r) => fit(r, columns.length)),
      footer: table.footer ? fit(table.footer, columns.length) : undefined,
    });

  const setCell = (ri: number, ci: number, v: string) =>
    onChange({ ...table, rows: table.rows.map((r, i) => (i === ri ? arr.set(r, ci, v) : r)) });

  const cols = table.columns.length || 1;
  const grid = { gridTemplateColumns: `repeat(${cols}, minmax(130px, 1fr))` };

  const setHighlight = (v: string) =>
    onChange({ ...table, highlight: v === "" ? undefined : Number(v) });

  return (
    <div className="space-y-3">
      <Field label="Колонки таблицы">
        <StringList values={table.columns} onChange={setColumns} placeholder="Название колонки" addLabel="Добавить колонку" />
      </Field>

      {table.columns.length > 0 && (
        <Field label={`Строки (${table.rows.length})`}>
          <div className="overflow-x-auto rounded-xl border border-ink/10 bg-card p-2.5">
            <div className="min-w-[420px] space-y-2">
              <div className="grid gap-1.5" style={grid}>
                {table.columns.map((c, i) => (
                  <div key={i} className="truncate text-[10px] font-bold uppercase tracking-wider text-ink/40">
                    {c || `Колонка ${i + 1}`}
                  </div>
                ))}
              </div>
              {table.rows.map((row, ri) => (
                <div key={ri} className="flex items-center gap-1.5">
                  <div className="grid flex-1 gap-1.5" style={grid}>
                    {table.columns.map((_, ci) => (
                      <input
                        key={ci}
                        value={row[ci] ?? ""}
                        onChange={(e) => setCell(ri, ci, e.target.value)}
                        className="w-full rounded-lg border border-ink/15 px-2 py-1.5 text-[12.5px] outline-none focus:border-brand-deep focus:ring-2 focus:ring-brand/40"
                      />
                    ))}
                  </div>
                  <RowButtons
                    index={ri}
                    count={table.rows.length}
                    onMove={(dir) =>
                      onChange({
                        ...table,
                        rows: arr.move(table.rows, ri, dir),
                        highlight:
                          table.highlight === undefined
                            ? undefined
                            : table.highlight === ri
                              ? ri + dir
                              : table.highlight === ri + dir
                                ? ri
                                : table.highlight,
                      })
                    }
                    onRemove={() => {
                      const rows = arr.remove(table.rows, ri);
                      onChange({
                        ...table,
                        rows,
                        highlight:
                          table.highlight === undefined
                            ? undefined
                            : table.highlight === ri
                              ? undefined
                              : table.highlight > ri
                                ? table.highlight - 1
                                : table.highlight,
                      });
                    }}
                  />
                </div>
              ))}
              <AddButton
                onClick={() => onChange({ ...table, rows: [...table.rows, table.columns.map(() => "")] })}
                label="Добавить строку"
              />
            </div>
          </div>
        </Field>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Подсвеченная строка" hint="Выделяется жёлтым в макете.">
          <SelectInput
            value={table.highlight === undefined ? "" : String(table.highlight)}
            onChange={setHighlight}
            options={[
              { value: "", label: "Нет" },
              ...table.rows.map((_, i) => ({ value: String(i), label: `Строка ${i + 1}` })),
            ]}
          />
        </Field>
        <Field label="Итоговая строка" hint="Например, «Итого» в отчёте.">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...table,
                footer: table.footer ? undefined : table.columns.map(() => ""),
              })
            }
            className={`flex h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-[13px] font-semibold transition-colors ${
              table.footer ? "border-brand-deep bg-brand/25 text-ink" : "border-ink/15 bg-card text-ink/55"
            }`}
          >
            {table.footer ? "Есть" : "Нет"}
            <span className={`h-4 w-7 rounded-full p-0.5 transition-colors ${table.footer ? "bg-brand-deep" : "bg-ink/20"}`}>
              <span className={`block h-3 w-3 rounded-full bg-card transition-transform ${table.footer ? "translate-x-3" : ""}`} />
            </span>
          </button>
        </Field>
      </div>

      {table.footer && (
        <Field label="Значения итоговой строки">
          <div className="grid gap-1.5" style={grid}>
            {table.columns.map((c, ci) => (
              <input
                key={ci}
                value={table.footer?.[ci] ?? ""}
                placeholder={c}
                onChange={(e) =>
                  onChange({ ...table, footer: arr.set(table.footer ?? [], ci, e.target.value) })
                }
                className="w-full rounded-lg border border-ink/15 bg-card px-2 py-1.5 text-[12.5px] outline-none focus:border-brand-deep focus:ring-2 focus:ring-brand/40"
              />
            ))}
          </div>
        </Field>
      )}
    </div>
  );
}

export function MockEditor({ mockKey, onClose }: { mockKey: string; onClose: () => void }) {
  const { content, update } = useApp();
  const confirm = useConfirm();
  const spec = content.mocks[mockKey];
  const [draft, setDraft] = useState<MockSpec>(() => structuredClone(spec ?? blankMock()));
  const readingScreenshot = useRef(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState("");

  const patch = (p: Partial<MockSpec>) => setDraft((d) => ({ ...d, ...p }));

  const attachScreenshot = async (file: File) => {
    if (readingScreenshot.current) return;
    readingScreenshot.current = true;
    setImageBusy(true);
    setImageError("");
    try {
      patch({ screenshot: await encodeScreenshot(file, true) });
    } catch (reason) {
      setImageError(reason instanceof Error ? reason.message : "Не удалось открыть скриншот.");
    } finally {
      readingScreenshot.current = false;
      setImageBusy(false);
    }
  };

  const pasteScreenshot = (event: ClipboardEvent) => {
    const file = Array.from(event.clipboardData?.files ?? []).find((item) => item.type.startsWith("image/"));
    if (!file) return;
    event.preventDefault();
    void attachScreenshot(file);
  };

  const changeKind = (kind: MockSpec["kind"]) =>
    setDraft((d) => {
      const next: MockSpec = { kind, title: d.title, caption: d.caption };
      if (d.status) next.status = d.status;
      if (kind === "desktop") {
        next.sections = d.sections ?? ["Главное", "Студенты", "Сессия"];
        next.links = d.links ?? [];
      } else {
        next.toolbar = d.toolbar;
        next.fields = d.fields;
        next.settings = d.settings;
        next.table = d.table;
        next.tabs = d.tabs;
        next.actions = d.actions;
      }
      return next;
    });

  const save = () => {
    update((d) => ops.setMock(d, mockKey, draft));
    onClose();
  };

  const remove = async () => {
    const ok = await confirm({
      title: "Удалить макет?",
      text: "Макет исчезнет из всех шагов, где он используется.",
      confirmLabel: "Удалить",
    });
    if (ok) {
      update((d) => ops.deleteMock(d, mockKey));
      onClose();
    }
  };

  if (!spec) return null;

  return (
    <EditorModal
      title="Редактирование макета окна"
      subtitle="Иллюстрация окна 1С"
      size="xl"
      onClose={onClose}
      onSave={save}
      onPaste={pasteScreenshot}
      busy={imageBusy}
      extra={
        <button
          type="button"
          onClick={remove}
          disabled={imageBusy}
          className="mr-auto rounded-xl border border-red-200 px-3.5 py-2.5 text-[12.5px] font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          Удалить макет
        </button>
      }
    >
      <ScreenshotField
        attached={Boolean(draft.screenshot)}
        busy={imageBusy}
        error={imageError}
        onSelect={attachScreenshot}
        onRemove={() => {
          setImageError("");
          patch({ screenshot: undefined });
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Заголовок окна" required>
          <TextInput value={draft.title} onChange={(v) => patch({ title: v })} />
        </Field>
        {!draft.screenshot && <Field label="Тип макета">
          <SelectInput
            value={draft.kind}
            onChange={(v) => changeKind(v as MockSpec["kind"])}
            options={[
              { value: "desktop", label: "Рабочий стол (разделы + плитки)" },
              { value: "list", label: "Список / журнал" },
              { value: "form", label: "Форма документа" },
              { value: "report", label: "Отчёт" },
            ]}
          />
        </Field>}
      </div>
      <Field label={draft.screenshot ? "Подпись под скриншотом" : "Подпись под макетом"}>
        <TextInput value={draft.caption} onChange={(v) => patch({ caption: v })} />
      </Field>
      {!draft.screenshot && (
        <>
          <Field label="Строка состояния" hint="Необязательно. Текст в нижней полосе окна.">
            <TextInput value={draft.status ?? ""} onChange={(v) => patch({ status: v })} />
          </Field>

          {draft.kind === "desktop" ? (
            <>
              <Field label="Разделы на панели слева">
                <StringList
                  values={draft.sections ?? []}
                  onChange={(v) => patch({ sections: v })}
                  placeholder="Название раздела"
                  addLabel="Добавить раздел"
                />
              </Field>
              <Field label="Плитки команд">
                <ObjectList<MockLink>
                  items={draft.links ?? []}
                  onChange={(v) => patch({ links: v })}
                  addLabel="Добавить плитку"
                  create={() => ({ icon: "FileText", label: "Новая команда" })}
                  schema={[
                    { key: "icon", label: "Иконка", type: "icon" },
                    { key: "label", label: "Название" },
                    { key: "badge", label: "Счётчик (необязательно)", placeholder: "12" },
                  ]}
                />
              </Field>
            </>
          ) : (
            <>
              <Field label="Панель команд (кнопки сверху)">
                <ObjectList<MockToolbarItem>
                  items={draft.toolbar ?? []}
                  onChange={(v) => patch({ toolbar: v })}
                  addLabel="Добавить кнопку"
                  create={() => ({ icon: "Plus", label: "Кнопка" })}
                  schema={[
                    { key: "icon", label: "Иконка", type: "icon" },
                    { key: "label", label: "Название" },
                    { key: "accent", label: "Акцентная (жёлтая)", type: "bool" },
                  ]}
                />
              </Field>

              {draft.kind === "form" && (
                <Field label="Вкладки формы">
                  <StringList
                    values={draft.tabs ?? []}
                    onChange={(v) => patch({ tabs: v })}
                    placeholder="Название вкладки"
                    addLabel="Добавить вкладку"
                  />
                </Field>
              )}

              {draft.kind === "report" ? (
                <Field label="Параметры отчёта">
                  <ObjectList<MockField>
                    items={draft.settings ?? []}
                    onChange={(v) => patch({ settings: v })}
                    addLabel="Добавить параметр"
                    create={() => ({ label: "Параметр", value: "" })}
                    schema={[
                      { key: "label", label: "Название" },
                      { key: "value", label: "Значение" },
                      { key: "wide", label: "На всю ширину", type: "bool" },
                    ]}
                  />
                </Field>
              ) : (
                <Field label="Поля шапки">
                  <ObjectList<MockField>
                    items={draft.fields ?? []}
                    onChange={(v) => patch({ fields: v })}
                    addLabel="Добавить поле"
                    create={() => ({ label: "Поле", value: "" })}
                    schema={[
                      { key: "label", label: "Название" },
                      { key: "value", label: "Значение" },
                      { key: "wide", label: "На всю ширину", type: "bool" },
                    ]}
                  />
                </Field>
              )}

              <Field label="Таблица">
                {draft.table ? (
                  <div className="space-y-2">
                    <TableEditor table={draft.table} onChange={(t) => patch({ table: t })} />
                    <button
                      type="button"
                      onClick={() => patch({ table: undefined })}
                      className="text-[12px] font-semibold text-red-600 hover:underline"
                    >
                      Убрать таблицу
                    </button>
                  </div>
                ) : (
                  <AddButton
                    onClick={() => patch({ table: { columns: ["Колонка 1", "Колонка 2"], rows: [["", ""]] } })}
                    label="Добавить таблицу"
                  />
                )}
              </Field>

              {draft.kind === "form" && (
                <Field label="Кнопки внизу формы">
                  <ObjectList<{ label: string; primary?: boolean }>
                    items={draft.actions ?? []}
                    onChange={(v) => patch({ actions: v })}
                    addLabel="Добавить кнопку"
                    create={() => ({ label: "Кнопка" })}
                    schema={[
                      { key: "label", label: "Название" },
                      { key: "primary", label: "Основная (жёлтая)", type: "bool" },
                    ]}
                  />
                </Field>
              )}
            </>
          )}
        </>
      )}

      <div>
        <div className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
          Предпросмотр
        </div>
        <MockWindow spec={draft} />
      </div>
    </EditorModal>
  );
}

// ===========================================================================
// ПРОСТЫЕ СПИСКИ
// ===========================================================================

export function GlossaryEditor({
  value,
  onSave,
  onClose,
}: {
  value: GlossaryTerm;
  onSave: (v: GlossaryTerm) => void;
  onClose: () => void;
}) {
  const [term, setTerm] = useState(value.term);
  const [def, setDef] = useState(value.def);
  return (
    <EditorModal title="Термин глоссария" onClose={onClose} onSave={() => onSave({ term: term.trim() || "Термин", def: def.trim() })}>
      <Field label="Термин" required>
        <TextInput value={term} onChange={setTerm} />
      </Field>
      <Field label="Определение" required>
        <TextArea value={def} onChange={setDef} rows={4} />
      </Field>
    </EditorModal>
  );
}

export function FaqEditor({
  value,
  onSave,
  onClose,
}: {
  value: FaqItem;
  onSave: (v: FaqItem) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState(value.q);
  const [a, setA] = useState(value.a);
  return (
    <EditorModal title="Вопрос и ответ" onClose={onClose} onSave={() => onSave({ q: q.trim() || "Вопрос", a: a.trim() })}>
      <Field label="Вопрос" required>
        <TextArea value={q} onChange={setQ} rows={2} />
      </Field>
      <Field label="Ответ" required>
        <TextArea value={a} onChange={setA} rows={5} />
      </Field>
    </EditorModal>
  );
}

export function HotkeyEditor({
  value,
  onSave,
  onClose,
}: {
  value: Hotkey;
  onSave: (v: Hotkey) => void;
  onClose: () => void;
}) {
  const [action, setAction] = useState(value.action);
  const [keys, setKeys] = useState(value.keys.join(", "));
  const save = () =>
    onSave({
      action: action.trim() || "Действие",
      keys: keys.split(",").map((k) => k.trim()).filter(Boolean),
    });
  return (
    <EditorModal title="Горячая клавиша" size="md" onClose={onClose} onSave={save}>
      <Field label="Действие" required>
        <TextInput value={action} onChange={setAction} placeholder="Провести документ" />
      </Field>
      <Field label="Клавиши" required hint="Через запятую: Ctrl, Enter">
        <TextInput value={keys} onChange={setKeys} placeholder="Ctrl, Enter" />
      </Field>
    </EditorModal>
  );
}

/** Варианты ответа с отслеживанием индекса правильного при правке, перестановке и удалении. */
function OptionsList({
  options,
  answer,
  onChange,
}: {
  options: string[];
  answer: number;
  onChange: (options: string[], answer: number) => void;
}) {
  const set = (i: number, v: string) => onChange(arr.set(options, i, v), answer);
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= options.length) return;
    onChange(arr.move(options, i, dir), answer === i ? j : answer === j ? i : answer);
  };
  const remove = (i: number) => {
    const next = arr.remove(options, i);
    const nextAnswer = answer === i ? Math.min(i, next.length - 1) : answer > i ? answer - 1 : answer;
    onChange(next, Math.max(0, nextAnswer));
  };
  const add = () => onChange([...options, ""], answer);

  return (
    <div className="space-y-2">
      {options.map((o, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <span
            className={`mt-2.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold ${
              i === answer ? "bg-brand text-onbrand ring-1 ring-brand-deep" : "text-ink/30"
            }`}
            title={i === answer ? "Правильный ответ" : undefined}
          >
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <TextInput value={o} placeholder="Вариант ответа" onChange={(v) => set(i, v)} />
          </div>
          <RowButtons
            index={i}
            count={options.length}
            onMove={(dir) => move(i, dir)}
            onRemove={() => remove(i)}
          />
        </div>
      ))}
      <AddButton onClick={add} label="Добавить вариант" />
    </div>
  );
}

export function QuizEditor({
  value,
  onSave,
  onClose,
}: {
  value: QuizQ;
  onSave: (v: QuizQ) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState(value.q);
  const [options, setOptions] = useState<string[]>(value.options);
  const [answer, setAnswer] = useState(value.answer);
  const [why, setWhy] = useState(value.why);
  const [error, setError] = useState<string | null>(null);

  const changeOptions = (next: string[], nextAnswer: number) => {
    setOptions(next);
    setAnswer(nextAnswer);
  };

  const save = () => {
    const opts = options.map((o) => o.trim()).filter(Boolean);
    if (opts.length < 2) {
      setError("Нужно минимум два варианта ответа.");
      return;
    }
    const answerText = options[answer]?.trim();
    const correct = Math.max(0, opts.indexOf(answerText ?? ""));
    onSave({ q: q.trim() || "Вопрос", options: opts, answer: correct, why: why.trim() });
  };

  return (
    <EditorModal title="Вопрос теста" onClose={onClose} onSave={save}>
      <Field label="Вопрос" required>
        <TextArea value={q} onChange={setQ} rows={2} />
      </Field>
      <Field label="Варианты ответа" required hint="Минимум два варианта. Номер правильного ответа отмечен жёлтым.">
        <OptionsList options={options} answer={answer} onChange={changeOptions} />
      </Field>
      <Field label="Правильный ответ" required>
        <SelectInput
          value={String(answer)}
          onChange={(v) => setAnswer(Number(v))}
          options={options.map((o, i) => ({ value: String(i), label: `${i + 1}. ${o || "—"}` }))}
        />
      </Field>
      <Field label="Пояснение" hint="Показывается после ответа.">
        <TextArea value={why} onChange={setWhy} rows={2} />
      </Field>
      {error && <p className="text-[12.5px] font-semibold text-red-600">{error}</p>}
    </EditorModal>
  );
}

export function ChecklistEditor({
  value,
  onSave,
  onClose,
}: {
  value: string[];
  onSave: (v: string[]) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<string[]>(value);
  return (
    <EditorModal
      title="Чек-лист первой недели"
      subtitle="Все пункты сразу"
      onClose={onClose}
      onSave={() => onSave(items.map((i) => i.trim()).filter(Boolean))}
    >
      <Field label="Пункты чек-листа">
        <StringList values={items} onChange={setItems} multiline addLabel="Добавить пункт" />
      </Field>
    </EditorModal>
  );
}

export function ServiceEditor({
  value,
  onSave,
  onClose,
}: {
  value: ServiceItem;
  onSave: (v: ServiceItem) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(value.title);
  const [desc, setDesc] = useState(value.desc);
  const [icon, setIcon] = useState(value.icon);
  return (
    <EditorModal title="Сервисная страница" size="md" onClose={onClose} onSave={() => onSave({ ...value, title: title.trim() || value.title, desc: desc.trim(), icon })}>
      <Field label="Название" required>
        <TextInput value={title} onChange={setTitle} />
      </Field>
      <Field label="Описание">
        <TextArea value={desc} onChange={setDesc} rows={2} />
      </Field>
      <Field label="Иконка">
        <IconPicker value={icon} onChange={setIcon} />
      </Field>
    </EditorModal>
  );
}

// ===========================================================================
// ГЛАВНАЯ СТРАНИЦА
// ===========================================================================

export function HeroEditor({
  value,
  onSave,
  onClose,
}: {
  value: HeroData;
  onSave: (v: HeroData) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<HeroData>(value);
  const set = (p: Partial<HeroData>) => setD((x) => ({ ...x, ...p }));
  return (
    <EditorModal title="Первый экран" subtitle="Заголовок, описание и кнопки" onClose={onClose} onSave={() => onSave(d)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Надпись-метка">
          <TextInput value={d.kicker} onChange={(v) => set({ kicker: v })} />
        </Field>
        <Field label="Плашка справа">
          <TextInput value={d.badge} onChange={(v) => set({ badge: v })} />
        </Field>
      </div>
      <Field label="Заголовок — первая строка" required>
        <TextInput value={d.titleStart} onChange={(v) => set({ titleStart: v })} />
      </Field>
      <Field label="Заголовок — выделенное слово" hint="Выделяется жёлтым цветом.">
        <TextInput value={d.titleAccent} onChange={(v) => set({ titleAccent: v })} />
      </Field>
      <Field label="Заголовок — последняя строка">
        <TextInput value={d.titleEnd} onChange={(v) => set({ titleEnd: v })} />
      </Field>
      <Field label="Описание">
        <TextArea value={d.description} onChange={(v) => set({ description: v })} rows={3} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Главная кнопка">
          <TextInput value={d.ctaPrimary} onChange={(v) => set({ ctaPrimary: v })} />
        </Field>
        <Field label="Вторая кнопка">
          <TextInput value={d.ctaSecondary} onChange={(v) => set({ ctaSecondary: v })} />
        </Field>
      </div>
    </EditorModal>
  );
}

export function HowtoEditor({
  value,
  onSave,
  onClose,
}: {
  value: HowtoItem[];
  onSave: (v: HowtoItem[]) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<HowtoItem[]>(value);
  return (
    <EditorModal title="Блок «Как работать с пособием»" onClose={onClose} onSave={() => onSave(items)}>
      <ObjectList<HowtoItem>
        items={items}
        onChange={setItems}
        addLabel="Добавить карточку"
        create={() => ({ n: "Шаг N", icon: "Layers", t: "Новая карточка", d: "" })}
        schema={[
          { key: "n", label: "Номер", placeholder: "Шаг 1" },
          { key: "icon", label: "Иконка", type: "icon" },
          { key: "t", label: "Заголовок" },
          { key: "d", label: "Текст", type: "textarea", full: true },
        ]}
      />
    </EditorModal>
  );
}

export function PhilosophyEditor({
  value,
  onSave,
  onClose,
}: {
  value: PhilosophyData;
  onSave: (v: PhilosophyData) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<PhilosophyData>(value);
  const set = (p: Partial<PhilosophyData>) => setD((x) => ({ ...x, ...p }));
  return (
    <EditorModal title="Блок «Философия пособия»" onClose={onClose} onSave={() => onSave(d)}>
      <Field label="Заголовок">
        <TextInput value={d.title} onChange={(v) => set({ title: v })} />
      </Field>
      <Field label="Выделенный фрагмент" hint="Подсвечивается маркером.">
        <TextInput value={d.accent} onChange={(v) => set({ accent: v })} />
      </Field>
      <Field label="Первый абзац">
        <TextArea value={d.text1} onChange={(v) => set({ text1: v })} rows={3} />
      </Field>
      <Field label="Второй абзац">
        <TextArea value={d.text2} onChange={(v) => set({ text2: v })} rows={3} />
      </Field>
      <Field label="Главная мысль (цитата)">
        <TextArea value={d.quote} onChange={(v) => set({ quote: v })} rows={3} />
      </Field>
      <Field label="Примечание к цитате">
        <TextArea value={d.note} onChange={(v) => set({ note: v })} rows={2} />
      </Field>
      <Field label="Подпись ссылки">
        <TextInput value={d.linkLabel} onChange={(v) => set({ linkLabel: v })} />
      </Field>
    </EditorModal>
  );
}

export function TickerEditor({
  value,
  onSave,
  onClose,
}: {
  value: string[];
  onSave: (v: string[]) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<string[]>(value);
  return (
    <EditorModal title="Бегущая строка" size="md" onClose={onClose} onSave={() => onSave(items.map((i) => i.trim()).filter(Boolean))}>
      <Field label="Слова и фразы">
        <StringList values={items} onChange={setItems} placeholder="Например: Приказы о зачислении" addLabel="Добавить фразу" />
      </Field>
    </EditorModal>
  );
}

export function FooterEditor({
  value,
  onSave,
  onClose,
}: {
  value: FooterData;
  onSave: (v: FooterData) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<FooterData>(value);
  return (
    <EditorModal title="Подвал" size="md" onClose={onClose} onSave={() => onSave(d)}>
      <Field label="Первая строка">
        <TextInput value={d.line1} onChange={(v) => setD((x) => ({ ...x, line1: v }))} />
      </Field>
      <Field label="Вторая строка">
        <TextInput value={d.line2} onChange={(v) => setD((x) => ({ ...x, line2: v }))} />
      </Field>
    </EditorModal>
  );
}

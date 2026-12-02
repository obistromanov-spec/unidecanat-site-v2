import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { Icon, iconOptions } from "../ui";
import { arr } from "../../store/ops";

// ---------------------------------------------------------------------------
// Обёртка поля
// ---------------------------------------------------------------------------

export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
        {label}
        {required && <span className="text-red-500">*</span>}
      </div>
      {children}
      {hint && <p className="mt-1 text-[11.5px] leading-snug text-ink/45">{hint}</p>}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-card px-3.5 py-2.5 text-[13.5px] text-ink outline-none transition focus:border-brand-deep focus:ring-2 focus:ring-brand/40";

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      className={inputCls}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function Toggle({
  value,
  onChange,
  labelOn = "Включено",
  labelOff = "Выключено",
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  labelOn?: string;
  labelOff?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`flex h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-[13px] font-semibold transition-colors ${
        value ? "border-brand-deep bg-brand/25 text-ink" : "border-ink/15 bg-card text-ink/55"
      }`}
    >
      {value ? labelOn : labelOff}
      <span className={`h-4 w-7 rounded-full p-0.5 transition-colors ${value ? "bg-brand-deep" : "bg-ink/20"}`}>
        <span className={`block h-3 w-3 rounded-full bg-white transition-transform ${value ? "translate-x-3" : ""}`} />
      </span>
    </button>
  );
}

export function Segmented({
  value,
  onChange,
  options,
}: {
  value: number | string;
  onChange: (v: never) => void;
  options: { value: number | string; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-xl bg-ink/[0.06] p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value as never)}
          className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
            value === o.value ? "bg-card text-ink shadow-card" : "text-ink/55 hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function TextArea({
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <textarea
      className={`${inputCls} resize-y leading-relaxed`}
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function NumberInput({
  value,
  onChange,
  min = 0,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
}) {
  return (
    <input
      type="number"
      min={min}
      className={inputCls}
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      className={inputCls}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

// ---------------------------------------------------------------------------
// Кнопки управления строкой
// ---------------------------------------------------------------------------

export function RowButtons({
  index,
  count,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  const btn = "rounded-lg p-1.5 text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent";
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(-1)} title="Выше">
        <ArrowUp size={13} />
      </button>
      <button type="button" className={btn} disabled={index === count - 1} onClick={() => onMove(1)} title="Ниже">
        <ArrowDown size={13} />
      </button>
      <button
        type="button"
        className="rounded-lg p-1.5 text-red-500/70 transition-colors hover:bg-red-50 hover:text-red-600"
        onClick={onRemove}
        title="Удалить"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

export function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink/20 px-3 py-2.5 text-[12.5px] font-semibold text-ink/60 transition-colors hover:border-brand-deep hover:bg-brand/15 hover:text-ink"
    >
      <Plus size={14} />
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Список строк
// ---------------------------------------------------------------------------

export function StringList({
  values,
  onChange,
  placeholder,
  addLabel = "Добавить строку",
  multiline = false,
}: {
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-2">
      {values.map((v, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <span className="mt-2.5 w-4 shrink-0 text-right font-mono text-[10px] font-bold text-ink/30">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            {multiline ? (
              <TextArea value={v} rows={2} placeholder={placeholder} onChange={(v2) => onChange(arr.set(values, i, v2))} />
            ) : (
              <TextInput value={v} placeholder={placeholder} onChange={(v2) => onChange(arr.set(values, i, v2))} />
            )}
          </div>
          <RowButtons
            index={i}
            count={values.length}
            onMove={(dir) => onChange(arr.move(values, i, dir))}
            onRemove={() => onChange(arr.remove(values, i))}
          />
        </div>
      ))}
      <AddButton onClick={() => onChange([...values, ""])} label={addLabel} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Список объектов
// ---------------------------------------------------------------------------

export interface ObjField {
  key: string;
  label: string;
  type?: "text" | "textarea" | "icon" | "bool" | "keys" | "number";
  placeholder?: string;
  full?: boolean;
}

export function ObjectList<T extends object>({
  items,
  onChange,
  schema,
  create,
  addLabel = "Добавить",
}: {
  items: T[];
  onChange: (v: T[]) => void;
  schema: ObjField[];
  create: () => T;
  addLabel?: string;
}) {
  const patch = (i: number, p: Partial<T>) => onChange(arr.set(items, i, { ...items[i], ...p }));

  const renderField = (f: ObjField, item: T, i: number) => {
    const v = (item as Record<string, unknown>)[f.key];
    const set = (val: unknown) => patch(i, { [f.key]: val } as unknown as Partial<T>);
    switch (f.type) {
      case "icon":
        return <IconPicker value={String(v ?? "")} onChange={set} />;
      case "bool":
        return (
          <button
            type="button"
            onClick={() => set(!v)}
            className={`flex h-[42px] w-full items-center justify-between rounded-xl border px-3.5 text-[13px] font-semibold transition-colors ${
              v
                ? "border-brand-deep bg-brand/25 text-ink"
                : "border-ink/15 bg-card text-ink/55"
            }`}
          >
            {v ? "Да" : "Нет"}
            <span
              className={`h-4 w-7 rounded-full p-0.5 transition-colors ${v ? "bg-brand-deep" : "bg-ink/20"}`}
            >
              <span
                className={`block h-3 w-3 rounded-full bg-card transition-transform ${v ? "translate-x-3" : ""}`}
              />
            </span>
          </button>
        );
      case "keys":
        return (
          <TextInput
            value={Array.isArray(v) ? v.join(", ") : String(v ?? "")}
            placeholder={f.placeholder ?? "Ctrl, Enter"}
            onChange={(s) =>
              set(
                s
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean)
              )
            }
          />
        );
      case "number":
        return <NumberInput value={Number(v ?? 0)} onChange={set} />;
      case "textarea":
        return <TextArea value={String(v ?? "")} rows={2} placeholder={f.placeholder} onChange={set} />;
      default:
        return <TextInput value={String(v ?? "")} placeholder={f.placeholder} onChange={set} />;
    }
  };

  return (
    <div className="space-y-2.5">
      {items.map((item, i) => (
        <div key={i} className="rounded-xl border border-ink/10 bg-card p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold text-ink/35">#{i + 1}</span>
            <RowButtons
              index={i}
              count={items.length}
              onMove={(dir) => onChange(arr.move(items, i, dir))}
              onRemove={() => onChange(arr.remove(items, i))}
            />
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {schema.map((f) => (
              <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-ink/40">
                  {f.label}
                </div>
                {renderField(f, item, i)}
              </div>
            ))}
          </div>
        </div>
      ))}
      <AddButton onClick={() => onChange([...items, create()])} label={addLabel} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Выбор иконки
// ---------------------------------------------------------------------------

export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-[42px] w-full items-center gap-2.5 rounded-xl border border-ink/15 bg-card px-3.5 text-left text-[13px] font-medium text-ink transition-colors hover:border-ink/30"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-panel text-brand">
          <Icon name={value} size={14} />
        </span>
        <span className="truncate font-mono text-[12px]">{value}</span>
        <ChevronDown size={15} className={`ml-auto text-ink/40 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-2 grid max-h-48 grid-cols-6 gap-1 overflow-y-auto rounded-xl border border-ink/10 bg-card p-2 sm:grid-cols-8">
          {iconOptions.map((name) => (
            <button
              key={name}
              type="button"
              title={name}
              onClick={() => {
                onChange(name);
                setOpen(false);
              }}
              className={`flex h-9 items-center justify-center rounded-lg transition-colors ${
                value === name ? "bg-brand text-onbrand ring-1 ring-brand-deep" : "text-ink/60 hover:bg-ink/5"
              }`}
            >
              <Icon name={name} size={16} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

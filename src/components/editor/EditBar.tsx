import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useApp } from "../../store/app";

interface BarProps {
  label?: string;
  editLabel?: string;
  onEdit?: () => void;
  onUp?: () => void;
  onDown?: () => void;
  onDelete?: () => void;
}

/** Плавающая панель управления блоком (видна только в режиме редактирования). */
export function EditBar({ label, editLabel = "Изменить", onEdit, onUp, onDown, onDelete }: BarProps) {
  const btn = "rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/15 hover:text-white disabled:opacity-25";
  return (
    <div className="no-print z-20 flex items-center gap-1 rounded-xl bg-panel p-1 text-white shadow-lift ring-1 ring-white/10">
      {label && (
        <span className="hidden px-2 font-mono text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/45 sm:inline">
          {label}
        </span>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label={label ? `${editLabel}: ${label}` : editLabel}
          className="flex items-center gap-1.5 rounded-lg bg-brand px-2.5 py-1.5 text-[11px] font-bold text-onbrand transition-colors hover:bg-brand-2"
        >
          <Pencil size={11} strokeWidth={2.5} />
          {editLabel}
        </button>
      )}
      {onUp && (
        <button type="button" className={btn} onClick={onUp} title="Выше">
          <ArrowUp size={13} />
        </button>
      )}
      {onDown && (
        <button type="button" className={btn} onClick={onDown} title="Ниже">
          <ArrowDown size={13} />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          className="rounded-lg p-1.5 text-red-300 transition-colors hover:bg-red-500/25"
          onClick={onDelete}
          title="Удалить"
        >
          <Trash2 size={13} />
        </button>
      )}
    </div>
  );
}

/** Обёртка: в режиме редактирования подсвечивает блок пунктиром и показывает панель. */
export function Editable({
  children,
  bar,
  className = "",
}: {
  children: ReactNode;
  bar?: ReactNode;
  className?: string;
}) {
  const { editMode } = useApp();
  if (!editMode) return <>{children}</>;
  return (
    <div
      className={`relative rounded-2xl outline-2 outline-dashed outline-brand-deep/35 outline-offset-6 transition-colors hover:outline-brand-deep ${className}`}
    >
      {children}
      {bar && <div className="absolute -top-3.5 right-2 z-20">{bar}</div>}
    </div>
  );
}

/** Кнопка «Добавить …» в режиме редактирования. */
export function AddBlockButton({ onClick, label }: { onClick: () => void; label: string }) {
  const { editMode } = useApp();
  if (!editMode) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="no-print mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-card/60 py-4 text-[13px] font-bold text-ink/60 transition-all hover:border-brand-deep hover:bg-brand/15 hover:text-ink"
    >
      <Plus size={16} />
      {label}
    </button>
  );
}

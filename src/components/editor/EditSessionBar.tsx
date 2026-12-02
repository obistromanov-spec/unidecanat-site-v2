import { Database, LayoutTemplate, LogOut, Palette, Pencil, UploadCloud } from "lucide-react";
import { useApp } from "../../store/app";

interface Props {
  onEditHome: () => void;
  onEditTheme: () => void;
  onManage: () => void;
  onPublish: () => void;
  onFinish: () => void;
  error: string;
}

const toolButton = "inline-flex min-h-9 items-center gap-2 rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-semibold text-ink/85 transition-colors hover:bg-paper-2 disabled:opacity-50";

export function EditSessionBar({ onEditHome, onEditTheme, onManage, onPublish, onFinish, error }: Props) {
  const { publishing, hasChanges } = useApp();

  return (
    <section aria-label="Режим редактирования" className="border-b border-brand-deep/40 bg-card shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand text-onbrand">
            <Pencil size={16} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">Режим редактирования</p>
            <p className="text-sm text-ink/65" role="status">
              {hasChanges ? "Черновик виден только вам." : "Правки появятся у читателей после публикации."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={toolButton} onClick={onFinish} disabled={publishing}>
            <LogOut size={15} aria-hidden="true" />
            {hasChanges ? "Выйти" : "Завершить"}
          </button>
          <button type="button" onClick={onPublish} disabled={publishing || !hasChanges}
            className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-brand px-3 py-1.5 text-sm font-bold text-onbrand transition-colors hover:bg-brand-2 disabled:opacity-50">
            <UploadCloud size={16} aria-hidden="true" />
            {publishing ? "Публикуем…" : "Опубликовать и выйти"}
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-ink/10 px-4 py-2.5 sm:px-6">
        <button type="button" className={toolButton} onClick={onEditHome} disabled={publishing}>
          <LayoutTemplate size={15} aria-hidden="true" /> Главная страница
        </button>
        <button type="button" className={toolButton} onClick={onEditTheme} disabled={publishing}>
          <Palette size={15} aria-hidden="true" /> Оформление
        </button>
        <button type="button" className={toolButton} onClick={onManage} disabled={publishing}>
          <Database size={15} aria-hidden="true" /> Экспорт / импорт
        </button>
      </div>
      {error && (
        <p role="alert" className="border-t border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-ink sm:px-6">
          {error}
        </p>
      )}
    </section>
  );
}

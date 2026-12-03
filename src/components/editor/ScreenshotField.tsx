import { useRef } from "react";
import { ImagePlus, Upload } from "lucide-react";
import { screenshotAccept } from "../../store/screenshots";

interface Props {
  attached: boolean;
  busy: boolean;
  error: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export function ScreenshotField({ attached, busy, error, onSelect, onRemove }: Props) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <section aria-label="Скриншот 1С" className="space-y-3 rounded-xl border border-ink/15 bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand text-onbrand">
          <ImagePlus size={19} aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-bold text-ink">Скриншот 1С</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink/70">
            Вставьте изображение через <kbd className="kbd">Ctrl+V</kbd> или выберите файл PNG, JPG или WebP до 5 МБ.
          </p>
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept={screenshotAccept}
        aria-label="Файл скриншота"
        className="hidden"
        disabled={busy}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) onSelect(file);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-2 disabled:opacity-60">
          <Upload size={15} aria-hidden="true" />
          {attached ? "Заменить скриншот" : "Загрузить файл"}
        </button>
        {attached && (
          <button type="button" onClick={onRemove} disabled={busy}
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-ink/70 transition-colors hover:bg-paper-2 disabled:opacity-60">
            Вернуть схему
          </button>
        )}
      </div>
      {busy && <p role="status" className="text-sm text-ink/70">Открываем изображение…</p>}
      {error && <p role="alert" className="text-sm font-semibold text-ink">{error}</p>}
    </section>
  );
}

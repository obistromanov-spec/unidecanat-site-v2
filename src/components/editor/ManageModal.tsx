import { useRef, useState } from "react";
import {
  Copy,
  Download,
  RotateCcw,
  Upload,
  Check,
  Sparkles,
  Database,
} from "lucide-react";
import { readGuideContent } from "../../store/contentSchema";
import { makeGuideBackup } from "../../store/remote";
import { withManualCurriculum } from "../../store/curriculum";
import { hasManualChapters } from "../../data/chapters";
import { useApp } from "../../store/app";
import { ops } from "../../store/ops";
import { EditorModal, useConfirm } from "./EditorModal";
import { Field, TextArea } from "./Fields";

function download(name: string, text: string) {
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function readLegacyBackup(): string | null {
  try {
    return localStorage.getItem("dekanat-content-v1");
  } catch {
    return null;
  }
}

export function ManageModal({ onClose }: { onClose: () => void }) {
  const { content, replace, reset, update, hasChanges } = useApp();
  const confirm = useConfirm();
  const fileRef = useRef<HTMLInputElement>(null);
  const [paste, setPaste] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [legacyBackup] = useState(readLegacyBackup);

  const blocks = content.sections.reduce((a, s) => a + s.blocks.length, 0);
  const steps = content.sections.reduce(
    (a, s) => a + s.blocks.reduce((x, b) => x + b.steps.length, 0),
    0
  );
  const unused = ops.unusedMocks(content);

  const applyImport = (raw: string) => {
    try {
      replace(readGuideContent(JSON.parse(raw)));
      onClose();
    } catch {
      setError("Не удалось прочитать данные. Нужен JSON-файл, экспортированный из этого пособия.");
    }
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => applyImport(String(reader.result ?? ""));
    reader.onerror = () => setError("Не удалось открыть выбранный файл.");
    reader.readAsText(f);
  };

  const exportJSON = async (copy: boolean) => {
    if (exporting) return;
    setError(null);
    setExporting(true);
    try {
      const json = JSON.stringify(await makeGuideBackup(content), null, 2);
      if (copy) {
        await navigator.clipboard.writeText(json);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        download("dekanat-prof-content.json", json);
      }
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "NotAllowedError") {
        setError("Браузер не дал доступ к буферу обмена. Используйте «Скачать JSON».");
      } else {
        setError("Не удалось экспортировать копию со скриншотами. Проверьте подключение и повторите.");
      }
    } finally {
      setExporting(false);
    }
  };

  const doReset = async () => {
    const ok = await confirm({
      title: "Отменить правки в черновике?",
      text: "Вернётся версия, с которой вы начали редактирование. При необходимости сначала скачайте копию черновика.",
      confirmLabel: "Отменить правки",
    });
    if (ok) {
      reset();
      onClose();
    }
  };

  const upgradeCurriculum = async () => {
    const ok = await confirm({
      title: "Собрать черновик по руководству?",
      text: "В черновик войдут текущий раздел «Начало работы» и семь новых разделов по тому 3. Справочные страницы и тест тоже обновятся.",
      confirmLabel: "Обновить разделы",
    });
    if (ok) {
      replace(withManualCurriculum(content));
      onClose();
    }
  };

  const cleanup = async () => {
    const ok = await confirm({
      title: "Удалить неиспользуемые макеты?",
      text: `Будет удалено макетов: ${unused.length}. Они не привязаны ни к одному шагу.`,
      confirmLabel: "Удалить",
    });
    if (ok) update((d) => ops.cleanupMocks(d));
  };

  const btn =
    "flex items-center justify-center gap-2 rounded-xl border border-ink/15 bg-card px-4 py-3 text-[13px] font-semibold text-ink transition-colors hover:border-ink/30 disabled:opacity-60";

  return (
    <EditorModal title="Управление содержанием" subtitle="Экспорт, импорт и сброс"
      onClose={() => { if (!exporting) onClose(); }} busy={exporting}>
      {/* status */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-panel px-4 py-3.5 text-white">
        <Database size={16} className="text-brand" />
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-semibold">
            {hasChanges
              ? "Черновик с неопубликованными правками"
              : "Текущая версия пособия"}
          </div>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { n: content.sections.length, l: "разделов" },
          { n: blocks, l: "блоков" },
          { n: steps, l: "шагов" },
          { n: Object.keys(content.mocks).length, l: "макетов" },
          { n: content.glossary.length, l: "терминов" },
          { n: content.faq.length, l: "вопросов" },
          { n: content.quiz.length, l: "тестов" },
          { n: content.checklist.length, l: "пунктов" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-ink/10 bg-card px-3 py-2.5">
            <div className="font-display text-[18px] font-bold">{s.n}</div>
            <div className="text-[11px] text-ink/50">{s.l}</div>
          </div>
        ))}
      </div>

      {!hasManualChapters(content.sections) && (
        <div className="space-y-2 rounded-xl border border-brand-deep/40 bg-brand/10 p-4">
          <p className="text-sm font-bold text-ink">Новые разделы по тому 3</p>
          <p className="text-sm leading-relaxed text-ink/70">
            Добавьте главы 1, 2, 3, 4, 6, 8 и 9 в черновик. Затем проверьте содержание и опубликуйте правки.
          </p>
          <button type="button" className={btn} onClick={upgradeCurriculum} disabled={exporting}>
            Обновить разделы по руководству
          </button>
        </div>
      )}

      {/* export */}
      <div>
        <div className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
          Экспорт
        </div>
        <p className="mb-3 text-[12.5px] leading-relaxed text-ink/60">
          Скачайте копию текстов, макетов, оформления и скриншотов. Её можно загрузить обратно через это окно.
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <button type="button" className={btn} onClick={() => exportJSON(false)} disabled={exporting}>
            <Download size={15} />
            Скачать JSON
          </button>
          <button type="button" className={btn} onClick={() => exportJSON(true)} disabled={exporting}>
            {copied ? <Check size={15} className="text-green-600" /> : <Copy size={15} />}
            {copied ? "Скопировано" : "Скопировать в буфер"}
          </button>
        </div>
        {exporting && <p role="status" className="mt-2 text-sm text-ink/65">Собираем резервную копию…</p>}
      </div>

      {/* import */}
      <div>
        <div className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink/50">
          Импорт
        </div>
        <input ref={fileRef} type="file" accept=".json,application/json" onChange={onFile} className="hidden" />
        <button type="button" className={`${btn} w-full`} onClick={() => fileRef.current?.click()} disabled={exporting}>
          <Upload size={15} />
          Загрузить JSON-файл
        </button>
        {legacyBackup && (
          <button type="button" className={`${btn} mt-2 w-full`} onClick={() => applyImport(legacyBackup)} disabled={exporting}>
            Загрузить сохранение из старой версии
          </button>
        )}
        <div className="mt-3">
          <Field label="Или вставьте JSON сюда">
            <TextArea value={paste} onChange={setPaste} rows={3} placeholder='{"sections": [...]}' />
          </Field>
          {paste.trim() && (
            <button
              type="button"
              disabled={exporting}
              onClick={() => applyImport(paste)}
              className="mt-2 rounded-xl bg-panel px-4 py-2.5 text-[12.5px] font-bold text-white transition-colors hover:bg-panel-3"
            >
              Применить вставленный JSON
            </button>
          )}
        </div>
        {error && <p role="alert" className="mt-2 text-[12.5px] font-semibold text-red-600">{error}</p>}
      </div>

      {/* service */}
      <div className="flex flex-wrap gap-2.5 border-t border-ink/10 pt-4">
        {unused.length > 0 && (
          <button
            type="button"
            onClick={cleanup}
            disabled={exporting}
            className="flex items-center gap-2 rounded-xl border border-ink/15 px-3.5 py-2.5 text-[12.5px] font-semibold text-ink/70 transition-colors hover:bg-white"
          >
            <Sparkles size={14} />
            Удалить неиспользуемые макеты ({unused.length})
          </button>
        )}
        <button
          type="button"
          onClick={doReset}
          disabled={!hasChanges || exporting}
          className="flex items-center gap-2 rounded-xl border border-red-200 px-3.5 py-2.5 text-[12.5px] font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
        >
          <RotateCcw size={14} />
          Отменить правки в черновике
        </button>
      </div>
    </EditorModal>
  );
}

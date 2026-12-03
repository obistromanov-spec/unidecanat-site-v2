import { useState } from "react";
import {
  Plus, Check, Printer, Search, RefreshCw, Ellipsis, Save, ListPlus, UserPlus,
  FolderPlus, FileText, TableProperties, GraduationCap, Users, ChartColumn,
  BookOpen, BadgeRussianRuble, Star, Minus, Square, X, ChevronRight, Maximize2,
  type LucideIcon,
} from "lucide-react";
import type { MockSpec, MockField, Screenshot } from "../data/content";
import { screenshotSource } from "../store/remote";

const iconMap: Record<string, LucideIcon> = {
  Plus, Check, Printer, Search, RefreshCw, Ellipsis, Save, ListPlus, UserPlus,
  FolderPlus, FileText, TableProperties, GraduationCap, Users, ChartColumn,
  BookOpen, BadgeRussianRuble, Star,
};

function Ic({ name, size = 14, className = "" }: { name: string; size?: number; className?: string }) {
  const Cmp = iconMap[name] ?? FileText;
  return <Cmp size={size} className={className} strokeWidth={2.2} />;
}

function TitleBar({ title }: { title: string }) {
  return (
    <div className="mock-titlebar flex items-center gap-2 px-2.5 py-1.5 select-none">
      <span className="flex h-4.5 w-4.5 items-center justify-center rounded-[3px] bg-panel text-[8px] font-black text-brand tracking-tighter">
        1С
      </span>
      <span className="truncate text-[11px] font-semibold text-[#26262c]/90">{title} — 1С:Университет ПРОФ</span>
      <span className="ml-auto flex items-center gap-3 text-[#26262c]/60">
        <Minus size={12} />
        <Square size={10} />
        <X size={13} />
      </span>
    </div>
  );
}

function Toolbar({ items }: { items: NonNullable<MockSpec["toolbar"]> }) {
  return (
    <div className="flex items-stretch gap-0.5 border-b border-[#d8d4c8] bg-[#f6f4ee] px-1.5 py-1 overflow-x-auto">
      {items.map((t, i) => (
        <span
          key={i}
          className={`flex shrink-0 flex-col items-center gap-0.5 rounded px-2 py-1 text-[#26262c]/80 ${
            t.accent ? "bg-brand/70 ring-1 ring-brand-deep/40" : "hover:bg-black/5"
          }`}
        >
          <Ic name={t.icon} size={14} />
          <span className="text-[9px] leading-none font-medium">{t.label}</span>
        </span>
      ))}
    </div>
  );
}

function Fields({ fields }: { fields: MockField[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2 p-3 sm:grid-cols-3">
      {fields.map((f, i) => (
        <div key={i} className={f.wide ? "col-span-2 sm:col-span-3" : ""}>
          <div className="mb-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#26262c]/45">{f.label}</div>
          <div className="mock-input truncate px-2 py-1 text-[11px] text-[#26262c]/90">{f.value}</div>
        </div>
      ))}
    </div>
  );
}

function DataTable({ table }: { table: NonNullable<MockSpec["table"]> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-[11px]">
        <thead>
          <tr className="bg-[#eeeade]">
            {table.columns.map((c, i) => (
              <th key={i} className="border border-[#ddd8ca] px-2 py-1 text-left font-semibold text-[#26262c]/70">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, ri) => (
            <tr key={ri} className={table.highlight === ri ? "bg-[#fff3bf]" : ri % 2 ? "bg-[#faf8f2]" : "bg-[#fff]"}>
              {r.map((cell, ci) => (
                <td
                  key={ci}
                  className={`border border-[#e4dfd2] px-2 py-1 text-[#26262c]/85 ${
                    ci === 0 ? "text-[#26262c]/50" : ""
                  } ${table.highlight === ri && ci === 0 ? "border-l-2 border-l-brand-deep font-semibold text-[#26262c]" : ""}`}
                >
                  {cell || "—"}
                </td>
              ))}
            </tr>
          ))}
          {table.footer && (
            <tr className="bg-[#efe9d8] font-bold">
              {table.footer.map((cell, ci) => (
                <td key={ci} className="border border-[#ddd8ca] px-2 py-1 text-[#26262c]">
                  {cell}
                </td>
              ))}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Actions({ actions }: { actions: NonNullable<MockSpec["actions"]> }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-[#d8d4c8] bg-[#f6f4ee] px-2.5 py-2">
      {actions.map((a, i) => (
        <span
          key={i}
          className={`rounded px-2.5 py-1 text-[10.5px] font-semibold ${
            a.primary
              ? "bg-brand text-[#26262c] ring-1 ring-brand-deep/50 shadow-sm"
              : "bg-[#fff] text-[#26262c]/75 ring-1 ring-black/15"
          }`}
        >
          {a.label}
        </span>
      ))}
    </div>
  );
}

function StatusBar({ text }: { text: string }) {
  return (
    <div className="border-t border-[#d8d4c8] bg-[#efede4] px-2.5 py-1 text-[9.5px] text-[#26262c]/55">{text}</div>
  );
}

function DesktopBody({ spec }: { spec: MockSpec }) {
  return (
    <div className="flex min-h-[240px]">
      <div className="w-[34%] shrink-0 border-r border-[#ddd8ca] bg-[#f0eee6] p-1.5 sm:w-[26%]">
        {(spec.sections ?? []).map((s, i) => (
          <div
            key={i}
            className={`flex items-center gap-1 rounded px-1.5 py-1 text-[10px] ${
              i === 0 ? "bg-brand font-semibold text-[#26262c]" : "text-[#26262c]/70"
            }`}
          >
            {i === 0 && <ChevronRight size={10} />}
            <span className="truncate">{s}</span>
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-2 content-start gap-2 p-3 sm:grid-cols-3">
        {(spec.links ?? []).map((l, i) => (
          <div
            key={i}
            className="flex flex-col items-start gap-1.5 rounded-lg border border-[#e0dbcd] bg-[#fff] p-2.5 shadow-sm"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand text-[#26262c]">
              <Ic name={l.icon} size={15} />
            </span>
            <span className="text-[10.5px] font-semibold leading-tight text-[#26262c]/85">{l.label}</span>
            {l.badge && (
              <span className="rounded-full bg-panel px-1.5 py-px text-[8.5px] font-bold text-brand">{l.badge}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ScreenshotWindow({ screenshot, title, caption, float }: {
  screenshot: Screenshot;
  title: string;
  caption: string;
  float: boolean;
}) {
  const source = screenshotSource(screenshot);
  const [failedSource, setFailedSource] = useState<string>();
  const showImage = source && source !== failedSource;

  return (
    <figure className={float ? "" : "my-6"}>
      <div className="overflow-hidden rounded-xl border border-ink/15 bg-card shadow-card">
        {showImage ? (
          <img
            src={source}
            alt={title || "Скриншот окна 1С"}
            loading={float || "dataUrl" in screenshot ? "eager" : "lazy"}
            decoding="async"
            className="block max-h-[34rem] w-full object-contain"
            onError={() => setFailedSource(source)}
          />
        ) : (
          <p role="status" className="px-4 py-6 text-center text-sm text-ink/65">
            Не удалось загрузить скриншот.
          </p>
        )}
      </div>
      {(!float || "path" in screenshot) && (
        <figcaption className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-0.5 text-xs">
          {!float && <span className="text-ink/65">{caption}</span>}
          {source && "path" in screenshot && (
            <a href={source} target="_blank" rel="noopener noreferrer"
              className={`no-print inline-flex items-center gap-1.5 font-semibold underline underline-offset-3 ${
                float ? "text-white/80 hover:text-white" : "text-ink/75 hover:text-ink"
              }`}>
              <Maximize2 size={12} aria-hidden="true" />
              Открыть в полном размере
            </a>
          )}
        </figcaption>
      )}
    </figure>
  );
}

export default function MockWindow({ spec, float = false }: { spec: MockSpec; float?: boolean }) {
  if (spec.screenshot) {
    return <ScreenshotWindow screenshot={spec.screenshot} title={spec.title} caption={spec.caption} float={float} />;
  }

  return (
    <figure className={float ? "" : "my-6"}>
      <div className="mock-window overflow-hidden rounded-xl border border-black/15 bg-[#fbfaf5] shadow-[0_1px_2px_rgba(18,18,21,0.08),0_24px_48px_-20px_rgba(18,18,21,0.35)]">
        <TitleBar title={spec.title} />
        {spec.toolbar && <Toolbar items={spec.toolbar} />}
        {spec.tabs && (
          <div className="flex gap-0 overflow-x-auto border-b border-[#d8d4c8] bg-[#f6f4ee] px-1.5 pt-1.5">
            {spec.tabs.map((t, i) => (
              <span
                key={i}
                className={`whitespace-nowrap rounded-t-md border border-b-0 px-2.5 py-1 text-[10px] font-medium ${
                  i === 0
                    ? "border-[#d8d4c8] bg-[#fff] text-[#26262c]"
                    : "border-transparent text-[#26262c]/55"
                }`}
              >
                {t}
              </span>
            ))}
          </div>
        )}
        {spec.kind === "desktop" && <DesktopBody spec={spec} />}
        {spec.kind === "report" && (
          <div className="border-b border-[#e4dfd2] bg-[#f6f4ee]">
            <Fields fields={spec.settings ?? []} />
            <div className="px-3 pb-2.5">
              <span className="inline-block rounded bg-brand px-3 py-1 text-[10.5px] font-bold text-[#26262c] ring-1 ring-brand-deep/50">
                Сформировать
              </span>
            </div>
          </div>
        )}
        {spec.kind === "form" && spec.fields && (
          <div className="border-b border-[#e4dfd2] bg-[#fbfaf5]">
            <Fields fields={spec.fields} />
          </div>
        )}
        {spec.table && <DataTable table={spec.table} />}
        {spec.actions && <Actions actions={spec.actions} />}
        {spec.status && <StatusBar text={spec.status} />}
      </div>
      {!float && (
        <figcaption className="mt-2.5 flex items-start gap-2 text-xs text-[#26262c]/50">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-deep" />
          {spec.caption}
        </figcaption>
      )}
    </figure>
  );
}

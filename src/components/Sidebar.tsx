import { useRef, useState } from "react";
import { GraduationCap, Check, House, Printer, Plus, Pencil } from "lucide-react";
import { useApp } from "../store/app";
import { ops, uid } from "../store/ops";
import { Icon } from "./ui";
import { SectionEditor, ServiceEditor } from "./editor/editors";
import type { ServiceItem } from "../data/content";

interface Props {
  page: string;
  read: string[];
  onNavigate: (page: string) => void;
  onAddSection: (id: string) => void;
  onGate: () => void;
}

export default function Sidebar({ page, read, onNavigate, onAddSection, onGate }: Props) {
  const { content, update, editMode } = useApp();
  const { sections, services, brand } = content;
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editingService, setEditingService] = useState<string | null>(null);

  // скрытый жест: шесть быстрых кликов по значку «1С» открывают доступ редактора
  const taps = useRef<number[]>([]);
  const secretTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2600), now];
    if (taps.current.length >= 6) {
      taps.current = [];
      onGate();
    }
  };

  const visibleServices = services.filter((s) => editMode || s.id !== "deploy");
  const readCount = sections.filter((s) => read.includes(s.id)).length;
  const pct = sections.length ? Math.round((readCount / sections.length) * 100) : 0;

  const editingSectionObj = sections.find((s) => s.id === editingSection);
  const editingServiceObj = services.find((s) => s.id === editingService);

  const addSection = () => {
    const id = uid("sec");
    update((d) => ops.addSection(d, id));
    onAddSection(id);
  };

  return (
    <div className="flex h-full flex-col bg-panel text-white">
      {/* logo */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <button
          onClick={secretTap}
          aria-label="Деканат"
          className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-onbrand transition-transform active:scale-95"
        >
          <GraduationCap size={20} strokeWidth={2.2} className="transition-transform group-hover:-rotate-6" />
        </button>
        <button onClick={() => onNavigate("home")} className="min-w-0 flex-1 text-left">
          <span className="block truncate font-display text-[13px] font-bold leading-tight tracking-wide">
            {brand.name}
          </span>
          <span className="block truncate text-[10.5px] text-white/50">{brand.subtitle}</span>
        </button>
      </div>

      {/* progress */}
      <div className="border-b border-white/10 px-5 py-4">
        <div className="mb-2 flex items-baseline justify-between">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/45">Изучено</span>
          <span className="font-mono text-[11px] font-semibold text-brand">
            {readCount}/{sections.length} · {pct}%
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <button
          onClick={() => onNavigate("home")}
          className={`mb-3 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
            page === "home" ? "bg-brand font-semibold text-onbrand" : "text-white/75 hover:bg-white/5"
          }`}
        >
          <House size={16} />
          Обзор пособия
        </button>

        <div className="mb-2 flex items-center justify-between px-3">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">Разделы</span>
          {editMode && (
            <button
              onClick={addSection}
              className="flex items-center gap-1 rounded-md bg-brand/20 px-1.5 py-0.5 text-[10px] font-bold text-brand transition-colors hover:bg-brand hover:text-onbrand"
              title="Добавить раздел"
            >
              <Plus size={11} /> раздел
            </button>
          )}
        </div>
        {sections.map((s) => {
          const active = page === s.id;
          const done = read.includes(s.id);
          return (
            <div
              key={s.id}
              className={`group mb-0.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 transition-colors ${
                active ? "bg-brand text-onbrand" : "text-white/75 hover:bg-white/5"
              }`}
            >
              <button onClick={() => onNavigate(s.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <span className={`font-mono text-[10px] font-bold ${active ? "text-ink/60" : "text-brand/70"}`}>{s.num}</span>
                <span className={`min-w-0 flex-1 break-words text-[13px] leading-snug ${active ? "font-semibold" : ""}`}>{s.title}</span>
                {done ? (
                  <span className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full ${active ? "bg-ink text-brand" : "bg-brand text-onbrand"}`}>
                    <Check size={11} strokeWidth={3} />
                  </span>
                ) : (
                  <Icon name={s.icon} size={15} className={`shrink-0 ${active ? "text-ink/70" : "text-white/35 group-hover:text-white/60"}`} />
                )}
              </button>
              {editMode && (
                <button
                  onClick={() => setEditingSection(s.id)}
                  className={`shrink-0 rounded-md p-1 transition-colors ${
                    active ? "text-ink/60 hover:bg-black/10" : "text-white/35 hover:bg-white/10 hover:text-white"
                  }`}
                  title="Редактировать раздел"
                >
                  <Pencil size={12} />
                </button>
              )}
            </div>
          );
        })}

        <div className="mb-2 mt-5 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
          Сервисы
        </div>
        {visibleServices.map((s) => {
          const active = page === s.id;
          return (
            <div
              key={s.id}
              className={`group mb-0.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 transition-colors ${
                active ? "bg-brand font-semibold text-onbrand" : "text-white/75 hover:bg-white/5"
              }`}
            >
              <button onClick={() => onNavigate(s.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left text-[13px]">
                <Icon name={s.icon} size={15} className={`shrink-0 ${active ? "text-ink/70" : "text-white/40"}`} />
                <span className="truncate">{s.title}</span>
              </button>
              {editMode && (
                <button
                  onClick={() => setEditingService(s.id)}
                  className={`shrink-0 rounded-md p-1 transition-colors ${
                    active ? "text-ink/60 hover:bg-black/10" : "text-white/35 hover:bg-white/10 hover:text-white"
                  }`}
                  title="Редактировать страницу"
                >
                  <Pencil size={12} />
                </button>
              )}
            </div>
          );
        })}
      </nav>

      {/* footer */}
      <div className="border-t border-white/10 px-5 py-4">
        {!editMode && (
          <button
            onClick={() => window.print()}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Printer size={14} />
            Печать раздела
          </button>
        )}
        <p className="mt-3 text-[10px] leading-relaxed text-white/35">
          Названия команд могут отличаться в зависимости от версии конфигурации.
        </p>
      </div>

      {editMode && editingSectionObj && (
        <SectionEditor
          section={editingSectionObj}
          onClose={() => setEditingSection(null)}
          onSave={(patch) => {
            update((d) => ops.updateSection(d, editingSectionObj.id, patch));
            setEditingSection(null);
          }}
        />
      )}

      {editMode && editingServiceObj && (
        <ServiceEditor
          value={editingServiceObj}
          onClose={() => setEditingService(null)}
          onSave={(v: ServiceItem) => {
            update((d) =>
              ops.list(d, "services", (a) => {
                const i = a.findIndex((x) => x.id === v.id);
                if (i >= 0) a[i] = v;
              })
            );
            setEditingService(null);
          }}
        />
      )}
    </div>
  );
}

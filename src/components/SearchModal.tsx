import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, CornerDownLeft, ArrowUp, ArrowDown, X } from "lucide-react";
import { useApp } from "../store/app";
import type { ContentData } from "../data/content";

interface Entry {
  page: string;
  kind: string;
  title: string;
  context: string;
}

function buildIndex({ sections, glossary, faq, services, deploy }: ContentData): Entry[] {
  const entries: Entry[] = [];
  for (const s of sections) {
    entries.push({ page: s.id, kind: "Раздел", title: `${s.num}. ${s.title}`, context: s.tagline });
    for (const b of s.blocks) {
      entries.push({ page: s.id, kind: s.title, title: b.title, context: b.intro ?? s.tagline });
      for (const st of b.steps) {
        entries.push({ page: s.id, kind: b.title, title: st.title, context: st.text.slice(0, 110) + "…" });
      }
    }
  }
  for (const g of glossary) {
    entries.push({ page: "glossary", kind: "Глоссарий", title: g.term, context: g.def.slice(0, 110) + "…" });
  }
  for (const f of faq) {
    entries.push({ page: "faq", kind: "FAQ", title: f.q, context: f.a.slice(0, 110) + "…" });
  }
  for (const sv of services) {
    entries.push({ page: sv.id, kind: "Сервис", title: sv.title, context: sv.desc });
  }
  for (const sec of deploy ?? []) {
    for (const st of sec.steps) {
      entries.push({
        page: "deploy",
        kind: `Деплой · ${sec.title.replace(/^\d+\.\s*/, "")}`,
        title: st.title,
        context: (st.text ?? st.list?.[0] ?? "").slice(0, 110),
      });
    }
  }
  return entries;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: string) => void;
}

export default function SearchModal({ open, onClose, onNavigate }: Props) {
  const { content, editMode } = useApp();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const index = useMemo(() => {
    const all = buildIndex(content);
    return editMode ? all : all.filter((e) => e.page !== "deploy");
  }, [content, editMode]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return index
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.context.toLowerCase().includes(q) ||
          e.kind.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [query, index]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => setCursor(0), [results.length]);

  const pick = (page: string) => {
    onNavigate(page);
    onClose();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter" && results[cursor]) {
      pick(results[cursor].page);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-panel/60 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-paper shadow-lift ring-1 ring-black/10"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-ink/10 px-4">
              <Search size={17} className="shrink-0 text-ink/40" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKey}
                placeholder="Поиск по пособию: «приказ», «ведомость», «отчисление»…"
                className="w-full bg-transparent py-4 text-[15px] text-ink outline-none placeholder:text-ink/35"
              />
              <button onClick={onClose} className="rounded-lg p-1.5 text-ink/40 hover:bg-ink/5">
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[46vh] overflow-y-auto p-2">
              {query.trim() === "" && (
                <div className="px-3 py-6 text-center text-[13px] text-ink/45">
                  Ищите по разделам, шагам, глоссарию и вопросам.
                  <br />
                  <span className="font-mono text-[11px] text-ink/35">Например: «зачисление» или «задолженность»</span>
                </div>
              )}
              {query.trim() !== "" && results.length === 0 && (
                <div className="px-3 py-6 text-center text-[13px] text-ink/45">
                  Ничего не найдено. Попробуйте другое слово.
                </div>
              )}
              {results.map((r, i) => (
                <button
                  key={i}
                  onClick={() => pick(r.page)}
                  onMouseEnter={() => setCursor(i)}
                  className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    cursor === i ? "bg-brand/25" : ""
                  }`}
                >
                  <span className="mt-0.5 shrink-0 rounded-md bg-panel px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wide text-brand">
                    {r.kind}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13.5px] font-semibold text-ink">{r.title}</span>
                    <span className="block truncate text-[11.5px] text-ink/50">{r.context}</span>
                  </span>
                  {cursor === i && <CornerDownLeft size={14} className="ml-auto mt-1 shrink-0 text-ink/40" />}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 border-t border-ink/10 bg-paper-2/60 px-4 py-2 text-[10.5px] text-ink/45">
              <span className="flex items-center gap-1.5">
                <ArrowUp size={11} /> <ArrowDown size={11} /> навигация
              </span>
              <span className="flex items-center gap-1.5">
                <CornerDownLeft size={11} /> открыть
              </span>
              <span className="ml-auto font-mono">Esc — закрыть</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, X, GraduationCap, CircleCheck } from "lucide-react";
import { AppProvider, useApp } from "./store/app";
import Sidebar from "./components/Sidebar";
import SearchModal from "./components/SearchModal";
import Home from "./components/Home";
import SectionPage from "./components/SectionPage";
import { GlossaryPage, HotkeysPage, FaqPage, ChecklistPage, QuizPage } from "./components/Extras";
import DeployPage from "./components/DeployPage";
import { defaultBrand } from "./data/content";
import { hasManualChapters } from "./data/chapters";
import { ConfirmProvider, useConfirm } from "./components/editor/EditorModal";
import { ManageModal } from "./components/editor/ManageModal";
import { FooterEditor } from "./components/editor/editors";
import { ThemeModal, SiteModal } from "./components/editor/ThemeEditor";
import { OwnerGate } from "./components/OwnerGate";
import { EditBar } from "./components/editor/EditBar";
import { EditSessionBar } from "./components/editor/EditSessionBar";

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const serviceTitles: Record<string, string> = {
  glossary: "Глоссарий",
  hotkeys: "Шпаргалка по клавишам",
  faq: "Частые вопросы",
  checklist: "Чек-лист практики",
  quiz: "Тест для самопроверки",
  deploy: "Публикация на GitHub Pages",
};

const oldChecklistKey = "dekanat-checklist";
const manualChecklistKey = "dekanat-checklist-tom3";

export default function App() {
  return (
    <AppProvider>
      <ConfirmProvider>
        <Shell />
      </ConfirmProvider>
    </AppProvider>
  );
}

export function Shell() {
  const { content, update, editMode, loading, publishing, hasChanges, endEditing, publish } = useApp();
  const confirm = useConfirm();
  const sections = content.sections ?? [];
  const brand = content.brand ?? defaultBrand;

  const [page, setPage] = useState<string>("home");
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [siteOpen, setSiteOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedNotice, setPublishedNotice] = useState(false);
  const [footerEditing, setFooterEditing] = useState(false);
  const [autoEdit, setAutoEdit] = useState<string | null>(null);
  const [read, setRead] = useState<string[]>(() => load("dekanat-read", []));
  const [checklists, setChecklists] = useState<Record<string, number[]>>(() => ({
    [oldChecklistKey]: load(oldChecklistKey, []),
    [manualChecklistKey]: load(manualChecklistKey, []),
  }));
  const checklistKey = hasManualChapters(sections) ? manualChecklistKey : oldChecklistKey;
  const checked = checklists[checklistKey];

  useEffect(() => {
    localStorage.setItem("dekanat-read", JSON.stringify(read));
  }, [read]);

  useEffect(() => {
    localStorage.setItem(checklistKey, JSON.stringify(checked));
  }, [checklistKey, checked]);

  const openGate = useCallback(() => {
    if (!editMode) {
      setPublishedNotice(false);
      setGateOpen(true);
    }
  }, [editMode]);

  const closeEditorPanels = () => {
    setDrawer(false);
    setManageOpen(false);
    setThemeOpen(false);
    setSiteOpen(false);
    setFooterEditing(false);
    setAutoEdit(null);
    setPublishError("");
  };

  const finish = async () => {
    if (hasChanges && !await confirm({
      title: "Выйти без публикации?",
      text: "Черновик будет закрыт. Читатели по-прежнему увидят последнюю опубликованную версию.",
      confirmLabel: "Выйти без публикации",
    })) return;

    closeEditorPanels();
    endEditing();
  };

  const publishAndFinish = async () => {
    setPublishError("");
    try {
      await publish();
      closeEditorPanels();
      setPublishedNotice(true);
    } catch (reason) {
      setPublishError(reason instanceof Error ? reason.message : "Не удалось опубликовать черновик.");
    }
  };

  // скрытые триггеры: Ctrl+Shift+E, ?owner / #owner, клик-счётчик в меню
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (k === "e" || k === "у")) {
        e.preventDefault();
        openGate();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && k === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);

    const url = new URL(window.location.href);
    if (url.searchParams.has("owner") || url.hash === "#owner") {
      openGate();
      url.searchParams.delete("owner");
      if (url.hash === "#owner") url.hash = "";
      window.history.replaceState(window.history.state, "", url);
    }

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [openGate]);

  const navigate = useCallback((p: string) => {
    setPage(p);
    setDrawer(false);
    window.scrollTo({ top: 0 });
  }, []);

  const toggleRead = useCallback((id: string) => {
    setRead((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));
  }, []);

  const toggleCheck = useCallback((i: number) => {
    setChecklists((current) => {
      const entries = current[checklistKey];
      return {
        ...current,
        [checklistKey]: entries.includes(i) ? entries.filter((entry) => entry !== i) : [...entries, i],
      };
    });
  }, [checklistKey]);

  const handleAddSection = useCallback((id: string) => {
    setPage(id);
    setAutoEdit(id);
    setDrawer(false);
    window.scrollTo({ top: 0 });
  }, []);

  const section = sections.find((s) => s.id === page);
  const isService = !section && (page !== "deploy" || editMode)
    && Object.prototype.hasOwnProperty.call(serviceTitles, page);

  useEffect(() => {
    if (!section && !isService && page !== "home") setPage("home");
  }, [section, isService, page]);

  const service = content.services.find((s) => s.id === page);
  const currentTitle = section ? `${section.num}. ${section.title}` : (service?.title ?? serviceTitles[page] ?? brand.name);
  const safeChecked = checked.filter((i) => i < content.checklist.length);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-paper px-4">
        <p role="status" className="flex items-center gap-3 rounded-xl border border-ink/10 bg-card px-5 py-4 text-sm font-semibold shadow-card">
          <GraduationCap size={19} className="text-brand-deep" aria-hidden="true" />
          Загружаем пособие…
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* desktop sidebar */}
      <aside inert={publishing} className="no-print fixed inset-y-0 left-0 z-30 hidden w-[300px] lg:block">
                <Sidebar
          page={page}
          read={read}
          onNavigate={navigate}
          onAddSection={handleAddSection}
          onGate={openGate}
        />
      </aside>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-panel/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[300px] lg:hidden"
              initial={{ x: -320 }}
              animate={{ x: 0 }}
              exit={{ x: -320 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                onClick={() => setDrawer(false)}
                className="absolute -right-11 top-4 rounded-xl bg-brand p-2.5 text-onbrand shadow-lift"
                aria-label="Закрыть меню"
              >
                <X size={18} />
              </button>
              <Sidebar
                page={page}
                read={read}
                onNavigate={navigate}
                onAddSection={handleAddSection}
                onGate={openGate}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* top bar + edit banner */}
      <div className="no-print sticky top-0 z-20 lg:ml-[300px]">
        <div className="border-b border-ink/10 bg-paper/85 backdrop-blur-md">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <button
              onClick={() => setDrawer(true)}
              className="rounded-lg border border-ink/12 bg-card p-2 text-ink shadow-card lg:hidden"
              aria-label="Открыть меню"
            >
              <Menu size={17} />
            </button>
            <button
              onClick={() => navigate("home")}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-onbrand lg:hidden"
            >
              <GraduationCap size={16} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-bold text-ink">{currentTitle}</div>
              <div className="hidden text-[10.5px] text-ink/45 sm:block">
                {brand.name} — {brand.subtitle}
              </div>
            </div>
            <button
              onClick={() => setSearchOpen(true)}
              disabled={publishing}
              aria-label="Поиск по пособию"
              className="flex items-center gap-2.5 rounded-xl border border-ink/12 bg-card px-3.5 py-2 text-[12.5px] font-medium text-ink/55 shadow-card transition-colors hover:border-ink/25 hover:text-ink"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Поиск…</span>
              <kbd className="kbd hidden sm:inline-flex">Ctrl K</kbd>
            </button>
          </div>
        </div>

        {editMode && (
          <EditSessionBar
            onEditHome={() => setSiteOpen(true)}
            onEditTheme={() => setThemeOpen(true)}
            onManage={() => setManageOpen(true)}
            onPublish={publishAndFinish}
            onFinish={finish}
            error={publishError}
          />
        )}

        {!editMode && publishedNotice && (
          <div className="flex items-center gap-3 border-b border-ink/10 bg-card px-4 py-2.5 text-sm sm:px-6">
            <CircleCheck size={17} className="shrink-0 text-brand-deep" aria-hidden="true" />
            <p role="status" className="flex-1">Изменения опубликованы. Редактор закрыт.</p>
            <button type="button" onClick={() => setPublishedNotice(false)}
              aria-label="Закрыть уведомление" className="rounded-lg p-1.5 text-ink/60 hover:bg-paper-2">
              <X size={15} />
            </button>
          </div>
        )}
      </div>

      {/* content */}
      <main inert={publishing} className="lg:ml-[300px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {page === "home" && (
              <Home
                read={read}
                onNavigate={navigate}
                onSearch={() => setSearchOpen(true)}
                onAddSection={handleAddSection}
              />
            )}
            {section && (
              <SectionPage
                section={section}
                read={read}
                onNavigate={navigate}
                onToggleRead={toggleRead}
                autoEdit={autoEdit}
                onAutoEditDone={() => setAutoEdit(null)}
              />
            )}
            {page === "glossary" && <GlossaryPage />}
            {page === "hotkeys" && <HotkeysPage />}
            {page === "faq" && <FaqPage />}
            {page === "checklist" && (
              <ChecklistPage checked={safeChecked} onToggle={toggleCheck}
                onReset={() => setChecklists((current) => ({ ...current, [checklistKey]: [] }))} />
            )}
            {page === "quiz" && <QuizPage key={checklistKey} />}
            {page === "deploy" && editMode && <DeployPage />}

            {/* footer */}
            <footer className="border-t border-ink/10 bg-paper-2/60">
              <div className="relative mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-panel text-[10px] font-black text-brand">
                    1С
                  </span>
                  <p className="text-[11.5px] leading-snug text-ink/50">
                    {content.footer.line1}
                    <br />
                    {content.footer.line2}
                  </p>
                </div>
                <p className="font-mono text-[10.5px] text-ink/40">
                  {content.checklist.length} пунктов чек-листа · {sections.length} разделов
                </p>
                {editMode && (
                  <div className="absolute -top-3.5 right-4">
                    <EditBar label="Подвал" onEdit={() => setFooterEditing(true)} />
                  </div>
                )}
              </div>
            </footer>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ------------------------------ оверлеи ------------------------------ */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={navigate} />

      {gateOpen && !editMode && <OwnerGate onClose={() => setGateOpen(false)} />}

      {editMode && manageOpen && <ManageModal onClose={() => setManageOpen(false)} />}
      {editMode && themeOpen && <ThemeModal onClose={() => setThemeOpen(false)} />}
      {editMode && siteOpen && <SiteModal onClose={() => setSiteOpen(false)} />}

      {editMode && footerEditing && (
        <FooterEditor
          value={content.footer}
          onClose={() => setFooterEditing(false)}
          onSave={(v) => {
            update((d) => {
              d.footer = v;
            });
            setFooterEditing(false);
          }}
        />
      )}
    </div>
  );
}

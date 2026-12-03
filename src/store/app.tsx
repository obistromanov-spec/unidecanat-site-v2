import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode,
} from "react";
import { defaultContent, type ContentData } from "../data/content";
import { applyTheme, normalizeTheme } from "./theme";
import {
  cloudConfigured, readPublication, signInOwner, signOutOwner, writePublication, type Publication,
} from "./remote";

const REFRESH_INTERVAL = 30_000;

interface Draft {
  base: Publication;
  content: ContentData;
}

interface AppState {
  content: ContentData;
  update: (fn: (draft: ContentData) => void) => void;
  replace: (next: ContentData) => void;
  reset: () => void;
  editMode: boolean;
  beginEditing: (email: string, password: string) => Promise<void>;
  endEditing: () => void;
  publish: () => Promise<void>;
  loading: boolean;
  publishing: boolean;
  hasChanges: boolean;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [publication, setPublication] = useState<Publication | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(cloudConfigured);
  const [publishing, setPublishing] = useState(false);
  const revision = useRef<number | null>(null);
  const publicationPending = useRef(false);
  const signOutPending = useRef<Promise<void> | null>(null);
  const content = draft?.content ?? publication?.content ?? defaultContent;
  const editMode = draft !== null;
  const hasChanges = useMemo(
    () => draft !== null && (
      Object.values(draft.content.mocks).some(({ screenshot }) => screenshot && "dataUrl" in screenshot)
      || JSON.stringify(draft.content) !== JSON.stringify(draft.base.content)
    ),
    [draft],
  );

  const acceptPublication = useCallback((next: Publication) => {
    if (revision.current !== null && next.revision <= revision.current) return;
    revision.current = next.revision;
    setPublication(next);
  }, []);

  useEffect(() => {
    if (!cloudConfigured) return;
    let active = true;
    let pending = false;
    const refresh = async () => {
      if (pending || document.visibilityState === "hidden") return;
      pending = true;
      try {
        const next = revision.current === null ? await readPublication() : await readPublication(revision.current);
        if (active && next) acceptPublication(next);
      } catch {
        // При перебоях оставляем последнюю полученную версию для чтения.
      } finally {
        pending = false;
        if (active) setLoading(false);
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, REFRESH_INTERVAL);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [acceptPublication]);

  useEffect(() => {
    applyTheme(normalizeTheme(content.theme), content.brand);
  }, [content.theme, content.brand]);

  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  const beginEditing = useCallback(async (email: string, password: string) => {
    await signOutPending.current;
    const base = await readPublication();
    await signInOwner(email, password, base.ownerId);
    acceptPublication(base);
    setDraft({ base, content: base.content });
  }, [acceptPublication]);

  const endEditing = useCallback(() => {
    setDraft(null);
    signOutPending.current = signOutOwner().catch(() => {
      // Доступ в интерфейсе закрыт. Следующий сеанс потребует нового входа.
    });
  }, []);

  const publish = useCallback(async () => {
    if (!draft || publicationPending.current) return;
    publicationPending.current = true;
    setPublishing(true);
    try {
      const next = await writePublication(draft.base, draft.content);
      acceptPublication(next);
      endEditing();
    } finally {
      publicationPending.current = false;
      setPublishing(false);
    }
  }, [draft, acceptPublication, endEditing]);

  const update = useCallback((fn: (next: ContentData) => void) => {
    if (publicationPending.current) return;
    setDraft((current) => {
      if (!current) return current;
      const next = structuredClone(current.content);
      fn(next);
      return { ...current, content: next };
    });
  }, []);

  const replace = useCallback((next: ContentData) => {
    if (publicationPending.current) return;
    setDraft((current) => current && { ...current, content: next });
  }, []);

  const reset = useCallback(() => {
    if (publicationPending.current) return;
    setDraft((current) => current && { ...current, content: current.base.content });
  }, []);

  const value = {
    content, update, replace, reset, editMode, beginEditing, endEditing,
    publish, loading, publishing, hasChanges,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const value = useContext(Ctx);
  if (!value) throw new Error("useApp должен вызываться внутри AppProvider");
  return value;
}

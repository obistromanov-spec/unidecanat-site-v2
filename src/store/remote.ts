import { createClient } from "@supabase/supabase-js";
import { defaultContent, type ContentData } from "../data/content";
import { readGuideContent } from "./contentSchema";

const url = import.meta.env.VITE_SUPABASE_URL?.trim() ?? "";
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
export const cloudConfigured =
  /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) && /^sb_publishable_[\w-]+$/.test(key);

function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const timeout = AbortSignal.timeout(8000);
  const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  return fetch(input, { ...init, signal, cache: "no-store" });
}

const transport = { fetch: fetchWithTimeout };
const reader = cloudConfigured ? createClient(url, key, {
  global: transport,
  accessToken: async () => null,
}) : null;
const editor = cloudConfigured ? createClient(url, key, {
  global: transport,
  auth: { persistSession: false, detectSessionInUrl: false },
}) : null;

const table = "guide_publication";
const fields = "owner_id, revision, content";

export interface Publication {
  ownerId: string;
  revision: number;
  content: ContentData;
}

interface PublicationRow {
  owner_id: string;
  revision: number;
  content: unknown;
}

function fromRow(row: PublicationRow): Publication {
  return {
    ownerId: row.owner_id,
    revision: row.revision,
    content: row.content === null ? defaultContent : readGuideContent(row.content),
  };
}

export async function readPublication(): Promise<Publication>;
export async function readPublication(after: number): Promise<Publication | null>;
export async function readPublication(after?: number): Promise<Publication | null> {
  if (!reader) throw new Error("Редактор станет доступен после настройки Supabase по методичке.");
  const query = reader.from(table).select(fields).eq("id", 1);
  const { data, error } = await (after === undefined ? query : query.gt("revision", after)).maybeSingle();
  if (error || (!data && after === undefined)) {
    throw new Error("Не удалось загрузить общую версию. Проверьте подключение и настройку Supabase.");
  }
  return data ? fromRow(data) : null;
}

export async function signInOwner(email: string, password: string, ownerId: string): Promise<void> {
  if (!editor) throw new Error("Редактор станет доступен после настройки Supabase по методичке.");
  const { data, error } = await editor.auth.signInWithPassword({ email, password });
  if (error?.status === 429) throw new Error("Слишком много попыток. Попробуйте чуть позже.");
  if (error?.name === "AuthRetryableFetchError") {
    throw new Error("Не удалось связаться с Supabase. Проверьте подключение и попробуйте снова.");
  }
  if (error || !data.session) throw new Error("Проверьте почту и пароль редактора.");
  if (data.user.id !== ownerId || data.user.is_anonymous) {
    await signOutOwner();
    throw new Error("У этой учётной записи нет доступа редактора.");
  }
}

export async function signOutOwner(): Promise<void> {
  await editor?.auth.signOut({ scope: "local" });
}

export async function writePublication(base: Publication, content: ContentData): Promise<Publication> {
  if (!editor) throw new Error("Подключите Supabase по методичке.");
  const { data: { session } } = await editor.auth.getSession();
  if (session?.user.id !== base.ownerId) {
    throw new Error("Сеанс истёк. Скачайте черновик через «Экспорт / импорт» и войдите снова.");
  }

  const { data, error } = await editor.from(table)
    .update({ content: readGuideContent(content) })
    .eq("id", 1)
    .eq("revision", base.revision)
    .select(fields)
    .maybeSingle();
  if (error) {
    throw new Error("Не удалось подтвердить публикацию. Черновик открыт в редакторе. Проверьте подключение и попробуйте снова.");
  }
  if (!data) {
    throw new Error("Общая версия уже изменилась. Скачайте копию черновика, завершите редактирование и войдите снова.");
  }
  return fromRow(data);
}

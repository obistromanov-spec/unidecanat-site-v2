// ---------------------------------------------------------------------------
// Операции над контентом. Все функции мутируют переданный черновик ContentData.
// ---------------------------------------------------------------------------

import type { Block, ContentData, MockSpec, Section, Step } from "../data/content";

const pad = (n: number) => String(n).padStart(2, "0");

export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function renumber(d: ContentData) {
  d.sections.forEach((s, i) => {
    s.num = pad(i + 1);
  });
}

export function newStep(): Step {
  return { title: "Новый шаг", text: "Опишите, что нужно сделать на этом шаге." };
}

export function newBlock(id = uid("blk")): Block {
  return {
    id,
    title: "Новая тема",
    intro: "",
    steps: [newStep()],
  };
}

export function blankMock(): MockSpec {
  return {
    kind: "list",
    title: "Новый макет",
    caption: "Подпись под макетом окна",
    toolbar: [
      { icon: "Plus", label: "Создать", accent: true },
      { icon: "Search", label: "Найти" },
    ],
    table: { columns: ["Колонка 1", "Колонка 2"], rows: [["", ""]] },
    status: "",
  };
}

function findSection(d: ContentData, id: string) {
  return d.sections.find((s) => s.id === id);
}

function findBlock(d: ContentData, secId: string, blockId: string) {
  return findSection(d, secId)?.blocks.find((b) => b.id === blockId);
}

export const ops = {
  // ------------------------------ разделы ------------------------------
  updateSection(d: ContentData, id: string, patch: Partial<Section>) {
    const s = findSection(d, id);
    if (s) Object.assign(s, patch);
  },
  addSection(d: ContentData, id: string) {
    const sec: Section = {
      id,
      num: "00",
      icon: "FileText",
      title: "Новый раздел",
      tagline: "Краткое описание раздела",
      minutes: 10,
      level: "обязательно",
      intro: "Вводный текст: о чём этот раздел и зачем он сотруднику.",
      blocks: [newBlock()],
    };
    d.sections.push(sec);
    renumber(d);
  },
  deleteSection(d: ContentData, id: string) {
    d.sections = d.sections.filter((s) => s.id !== id);
    renumber(d);
  },
  moveSection(d: ContentData, id: string, dir: -1 | 1) {
    const i = d.sections.findIndex((s) => s.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= d.sections.length) return;
    const [x] = d.sections.splice(i, 1);
    d.sections.splice(j, 0, x);
    renumber(d);
  },

  // ------------------------------ блоки ------------------------------
  updateBlock(d: ContentData, secId: string, blockId: string, patch: Partial<Block>) {
    const b = findBlock(d, secId, blockId);
    if (b) Object.assign(b, patch);
  },
  addBlock(d: ContentData, secId: string, id: string) {
    const s = findSection(d, secId);
    if (s) s.blocks.push(newBlock(id));
  },
  deleteBlock(d: ContentData, secId: string, blockId: string) {
    const s = findSection(d, secId);
    if (s) s.blocks = s.blocks.filter((b) => b.id !== blockId);
  },
  moveBlock(d: ContentData, secId: string, blockId: string, dir: -1 | 1) {
    const s = findSection(d, secId);
    if (!s) return;
    const i = s.blocks.findIndex((b) => b.id === blockId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= s.blocks.length) return;
    const [x] = s.blocks.splice(i, 1);
    s.blocks.splice(j, 0, x);
  },

  // ------------------------------ шаги ------------------------------
  updateStep(d: ContentData, secId: string, blockId: string, index: number, step: Step) {
    const b = findBlock(d, secId, blockId);
    if (b && b.steps[index]) b.steps[index] = step;
  },
  addStep(d: ContentData, secId: string, blockId: string, after = -1) {
    const b = findBlock(d, secId, blockId);
    if (b) b.steps.splice(after + 1, 0, newStep());
  },
  deleteStep(d: ContentData, secId: string, blockId: string, index: number) {
    const b = findBlock(d, secId, blockId);
    if (b) b.steps.splice(index, 1);
  },
  moveStep(d: ContentData, secId: string, blockId: string, index: number, dir: -1 | 1) {
    const b = findBlock(d, secId, blockId);
    if (!b) return;
    arr.move(b.steps, index, dir);
  },

  // ------------------------------ макеты ------------------------------
  setMock(d: ContentData, key: string, spec: MockSpec) {
    d.mocks[key] = spec;
  },
  deleteMock(d: ContentData, key: string) {
    delete d.mocks[key];
    // снимаем ссылки на макет из шагов
    d.sections.forEach((s) =>
      s.blocks.forEach((b) =>
        b.steps.forEach((st) => {
          if (st.mock === key) delete st.mock;
        })
      )
    );
  },
  /** Удаляет макеты, на которые не ссылается ни один шаг. */
  cleanupMocks(d: ContentData) {
    const used = new Set<string>();
    d.sections.forEach((s) =>
      s.blocks.forEach((b) =>
        b.steps.forEach((st) => {
          if (st.mock) used.add(st.mock);
        })
      )
    );
    Object.keys(d.mocks).forEach((k) => {
      if (!used.has(k)) delete d.mocks[k];
    });
  },
  unusedMocks(d: ContentData): string[] {
    const used = new Set<string>();
    d.sections.forEach((s) =>
      s.blocks.forEach((b) =>
        b.steps.forEach((st) => {
          if (st.mock) used.add(st.mock);
        })
      )
    );
    return Object.keys(d.mocks).filter((k) => !used.has(k));
  },

  /** Изменить один из простых списков: глоссарий, FAQ, клавиши, чек-лист, тест… */
  list,
};

/** Неизменяемые операции над массивами (для редакторов). */
export const arr = {
  set<T>(a: T[], i: number, v: T): T[] {
    return a.map((x, idx) => (idx === i ? v : x));
  },
  remove<T>(a: T[], i: number): T[] {
    return a.filter((_, idx) => idx !== i);
  },
  move<T>(a: T[], i: number, dir: -1 | 1): T[] {
    const j = i + dir;
    if (j < 0 || j >= a.length) return a;
    const next = [...a];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  },
  insert<T>(a: T[], i: number, v: T): T[] {
    const next = [...a];
    next.splice(i + 1, 0, v);
    return next;
  },
};

type ListKey =
  | "glossary"
  | "faq"
  | "hotkeys"
  | "checklist"
  | "quiz"
  | "tickerItems"
  | "howto"
  | "services";

/** Изменить один из простых списков контента. */
export function list<K extends ListKey>(
  d: ContentData,
  key: K,
  fn: (a: ContentData[K]) => void
) {
  fn(d[key]);
}

// Дымовой тест: рендерит все страницы пособия и проверяет, что нет ошибок.
import { createServer } from "vite";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
  logLevel: "error",
});
try {
  const { AppProvider } = await vite.ssrLoadModule("/src/store/app.tsx");
  const { ConfirmProvider } = await vite.ssrLoadModule("/src/components/editor/EditorModal.tsx");
  const { defaultContent } = await vite.ssrLoadModule("/src/data/content.ts");
  const { readGuideContent } = await vite.ssrLoadModule("/src/store/contentSchema.ts");
  const { default: Home } = await vite.ssrLoadModule("/src/components/Home.tsx");
  const { default: SectionPage } = await vite.ssrLoadModule("/src/components/SectionPage.tsx");
  const Extras = await vite.ssrLoadModule("/src/components/Extras.tsx");
  const { default: Sidebar } = await vite.ssrLoadModule("/src/components/Sidebar.tsx");
  const { default: SearchModal } = await vite.ssrLoadModule("/src/components/SearchModal.tsx");

  const wrap = (el) => h(AppProvider, null, h(ConfirmProvider, null, el));
  const noop = () => {};
  const pages = [
    ["Home", h(Home, { read: [], onNavigate: noop, onSearch: noop, onAddSection: noop })],
    ["Sidebar", h(Sidebar, { page: "home", read: [], onNavigate: noop, onGate: noop, onAddSection: noop })],
    ["SearchModal", h(SearchModal, { open: true, onClose: noop, onNavigate: noop })],
    ...defaultContent.sections.map((s) => [
      `Section ${s.num} ${s.title}`,
      h(SectionPage, { section: s, read: [], onNavigate: noop, onToggleRead: noop, autoEdit: null, onAutoEditDone: noop }),
    ]),
    ["Glossary", h(Extras.GlossaryPage)],
    ["Hotkeys", h(Extras.HotkeysPage)],
    ["Faq", h(Extras.FaqPage)],
    ["Checklist", h(Extras.ChecklistPage, { checked: [0, 2], onToggle: noop, onReset: noop })],
    ["Quiz", h(Extras.QuizPage)],
    ["Deploy", h((await vite.ssrLoadModule("/src/components/DeployPage.tsx")).default)],

  ];

  let failed = 0;
  for (const [name, el] of pages) {
    try {
      const html = renderToString(wrap(el));
      console.log(`OK   ${name.padEnd(44)} ${html.length} симв.`);
    } catch (e) {
      failed++;
      console.log(`FAIL ${name}: ${e.message}`);
    }
  }

  // Проверка операций над контентом
  const { ops } = await vite.ssrLoadModule("/src/store/ops.ts");
  readGuideContent(defaultContent);
  const d = structuredClone(defaultContent);
  const before = d.sections.length;
  ops.addSection(d, "sec-test");
  ops.addBlock(d, "sec-test", "blk-test");
  ops.addStep(d, "sec-test", "blk-test", 0);
  ops.moveSection(d, "sec-test", -1);
  ops.deleteSection(d, "sec-test");
  console.log(`OPS  add/move/delete раздела: ${before} → ${d.sections.length}, нумерация: ${d.sections.map((s) => s.num).join(",")}`);
  console.log(`OPS  неиспользуемых макетов: ${ops.unusedMocks(d).length}`);

  console.log(failed ? `\nОшибок: ${failed}` : "\nВсе страницы отрендерились без ошибок");
  if (failed) process.exitCode = 1;
} finally {
  await vite.close();
}

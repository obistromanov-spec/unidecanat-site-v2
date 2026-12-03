import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
  logLevel: "error",
});
try {
  const { defaultContent } = await vite.ssrLoadModule("/src/data/content.ts");
  const { readGuideContent } = await vite.ssrLoadModule("/src/store/contentSchema.ts");
  const { withManualCurriculum } = await vite.ssrLoadModule("/src/store/curriculum.ts");
  const legacy = structuredClone(defaultContent);
  delete legacy.theme;
  delete legacy.brand;
  delete legacy.home;
  delete legacy.deploy;
  legacy.sections[0].blocks[0].steps[0].title = "Шаг из старой копии";

  const migrated = readGuideContent(JSON.parse(JSON.stringify(legacy)));
  assert.equal(migrated.sections[0].blocks[0].steps[0].title, "Шаг из старой копии");
  assert.deepEqual(migrated.theme, defaultContent.theme);
  assert.deepEqual(migrated.home, defaultContent.home);
  assert.deepEqual(migrated.brand, defaultContent.brand);
  assert.deepEqual(migrated.deploy, defaultContent.deploy);
  assert.throws(() => readGuideContent({ sections: [null] }));
  assert.throws(() => readGuideContent({ sections: [], mocks: { sample: { table: null } } }));
  console.log("OK старые копии импортируются, повреждённые данные отклоняются");

  const published = structuredClone(migrated);
  published.sections = [
    { ...published.sections[1], id: "orders", num: "01" },
    { ...published.sections[0], num: "02" },
  ];
  published.brand.name = "Название кафедры";
  published.theme.name = "Тема владельца";
  published.mocks.desktop.screenshot = { path: "a".repeat(64) + ".png" };
  const updated = readGuideContent(withManualCurriculum(published));
  assert.deepEqual(updated.sections.map(({ id }) => id), [
    "start", "student-orders", "performance", "contracts", "practice", "military-records", "final-attestation", "diplomas",
  ]);
  assert.deepEqual(updated.sections[0], { ...published.sections[1], num: "01" });
  assert.deepEqual(updated.sections.map(({ num }) => num), defaultContent.sections.map(({ num }) => num));
  assert.deepEqual(updated.theme, published.theme);
  assert.deepEqual(updated.brand, published.brand);
  assert.deepEqual(updated.mocks, published.mocks);
  assert.equal(published.sections[0].id, "orders");
  console.log("OK обновление сохраняет начало работы, оформление и скриншоты");
} finally {
  await vite.close();
}

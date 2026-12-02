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
} finally {
  await vite.close();
}

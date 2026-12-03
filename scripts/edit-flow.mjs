// Интеграционный тест режима редактирования: рендерит приложение в jsdom
// и проходит сценарий «открыть модалку → изменить → сохранить → проверить».
import { createServer } from "vite";
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body><div id='root'></div></body></html>", {
  url: "http://localhost",
  pretendToBeVisual: true,
});
const w = dom.window;
globalThis.window = w;
globalThis.document = w.document;
Object.defineProperty(globalThis, "navigator", { value: w.navigator, configurable: true });
globalThis.localStorage = w.localStorage;
globalThis.HTMLElement = w.HTMLElement;
globalThis.Node = w.Node;
globalThis.Element = w.Element;
globalThis.Event = w.Event;
globalThis.MouseEvent = w.MouseEvent;
globalThis.KeyboardEvent = w.KeyboardEvent;
globalThis.getComputedStyle = w.getComputedStyle;
globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
w.scrollTo = () => {};
class IO {
  constructor(cb) {
    this.cb = cb;
  }
  observe(el) {
    this.cb([{ isIntersecting: true, target: el, intersectionRatio: 1 }], this);
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver = IO;
w.IntersectionObserver = IO;
w.matchMedia = () => ({
  matches: false,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
});

// React загружаем только после установки jsdom-глобалов: иначе react-dom
// решает, что DOM недоступен, и отключает обработку событий ввода.
const { createElement: h, act } = await import("react");
const { createRoot } = await import("react-dom/client");

process.env.VITE_SUPABASE_URL = "https://guide-test.supabase.co";
process.env.VITE_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test_key";
const owner = {
  id: "7f1a8aed-ff81-4a56-872f-1e1dcf59901c",
  email: "editor@example.test",
  aud: "authenticated",
  role: "authenticated",
  app_metadata: {},
  user_metadata: {},
};
const password = "test-password";
const tokenPayload = { sub: owner.id, exp: Math.floor(Date.now() / 1000) + 3600, role: owner.role };
const jwt = [JSON.stringify({ alg: "HS256" }), JSON.stringify(tokenPayload), "test"]
  .map((part) => Buffer.from(part).toString("base64url")).join(".");
let row = { owner_id: owner.id, revision: 0, content: null };
const screenshots = new Map();
let failUpload = false;
let failPublish = false;
let signOuts = 0;
const jsonResponse = (value, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input);
  if (url.pathname === "/auth/v1/token") {
    const credentials = JSON.parse(init.body);
    if (credentials.email !== owner.email || credentials.password !== password) {
      return jsonResponse({ error_code: "invalid_credentials", msg: "Invalid login credentials" }, 400);
    }
    return jsonResponse({
      access_token: jwt, refresh_token: "mock-refresh", token_type: "bearer", expires_in: 3600, user: owner,
    });
  }
  if (url.pathname === "/auth/v1/logout") {
    signOuts++;
    return new Response(null, { status: 204 });
  }
  const asset = url.pathname.match(/^\/storage\/v1\/object\/(info\/)?guide-screenshots\/(.+)$/);
  if (asset) {
    const [, info, path] = asset;
    if (new Headers(init.headers).get("authorization") !== "Bearer " + jwt) {
      return jsonResponse({ message: "Unauthorized" }, 401);
    }
    if (info) {
      return screenshots.has(path)
        ? jsonResponse({ name: path })
        : jsonResponse({ code: "NoSuchKey", message: "Not found" }, 404);
    }
    if (failUpload) return jsonResponse({ message: "Service unavailable" }, 503);
    if (screenshots.has(path)) return jsonResponse({ code: "ResourceAlreadyExists", message: "Duplicate" }, 409);
    screenshots.set(path, new Uint8Array(init.body));
    return jsonResponse({ Key: "guide-screenshots/" + path });
  }
  if (url.pathname === "/rest/v1/guide_publication") {
    if (init.method === "PATCH") {
      if (new Headers(init.headers).get("authorization") !== "Bearer " + jwt) {
        return jsonResponse({ message: "Unauthorized" }, 401);
      }
      if (failPublish) return jsonResponse({ message: "Service unavailable" }, 503);
      if (url.searchParams.get("revision") !== "eq." + row.revision) return jsonResponse([]);
      const { content } = JSON.parse(init.body);
      if (Object.values(content.mocks).some(({ screenshot }) => screenshot && !screenshots.has(screenshot.path))) {
        return jsonResponse({ message: "Image must be uploaded first" }, 400);
      }
      row = { ...row, revision: row.revision + 1, content };
    } else {
      const after = url.searchParams.get("revision");
      if (after && row.revision <= Number(after.slice(3))) return jsonResponse([]);
    }
    return jsonResponse([row]);
  }
  throw new Error("Unexpected request to " + url.pathname);
};

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
  logLevel: "error",
});
let failed = 0;
const check = (name, cond, extra = "") => {
  if (cond) console.log(`OK   ${name}`);
  else {
    failed++;
    console.log(`FAIL ${name} ${extra}`);
  }
};

const all = (sel) => [...document.querySelectorAll(sel)];
const btn = (text, root = document) =>
  [...root.querySelectorAll("button")].find((b) => b.textContent.includes(text));
/** Кнопка в самой верхней открытой модалке. */
const top = (text) => [...document.querySelectorAll("button")].filter((b) => b.textContent.includes(text)).at(-1);
const byText = (text, sel = "*") =>
  all(sel).find((e) => e.textContent.trim() === text || e.textContent.includes(text));

function setInput(el, value) {
  const proto = el.tagName === "TEXTAREA" ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  el.dispatchEvent(new w.Event("input", { bubbles: true }));
}
async function click(el) {
  if (!el) throw new Error("Элемент для клика не найден");
  await act(async () => {
    el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  });
}
/** Переждать анимацию смены страницы. */
const wait = (ms = 500) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
let app;
const saved = () => app.content;
const pressCombo = (key = "E") =>
  act(async () => {
    w.dispatchEvent(new w.KeyboardEvent("keydown", { key, ctrlKey: true, shiftKey: true, bubbles: true }));
  });
/** Кнопка-тумблер в поле с указанной подписью (верхняя модалка). */
function toggleIn(label) {
  const l = all("div").find((d) => {
    const t = d.textContent.trim();
    const ok = d.children.length === 0 || (d.children.length === 1 && d.firstElementChild?.tagName === "SPAN");
    return ok && (t === label || t === label + "*");
  });
  return l?.parentElement?.querySelector("button");
}
/** Поле модалки по подписи. */
function field(label) {
  const l = all("div").find((d) => {
    const t = d.textContent.trim();
    const isLabel = d.children.length === 0 || (d.children.length === 1 && d.firstElementChild?.tagName === "SPAN");
    return isLabel && (t === label || t === label + "*");
  });
  const input = l?.parentElement?.querySelector("input, textarea, select");
  return input;
}

let root;
try {
  const { Shell } = await vite.ssrLoadModule("/src/App.tsx");
  const { AppProvider, useApp } = await vite.ssrLoadModule("/src/store/app.tsx");
  const { ConfirmProvider } = await vite.ssrLoadModule("/src/components/editor/EditorModal.tsx");
  const Probe = () => {
    app = useApp();
    return null;
  };
  root = createRoot(document.getElementById("root"));
  await act(async () => {
    root.render(h(AppProvider, null, h(ConfirmProvider, null, h(Probe), h(Shell))));
  });

  check("Главная отрисована", document.body.textContent.includes("Настольная книга"));
  check("Гостю не видны элементы редактирования", !btn("Редактировать") && !btn("Оформление"));
  check("Гостю не видна страница публикации", !document.body.textContent.includes("Публикация на GitHub Pages"));
  check("Гость не видит баннер редактирования", !document.body.textContent.includes("Режим редактирования"));

  const enterCredentials = async (pw) => {
    await act(async () => {
      setInput(document.querySelector('input[name="email"]'), owner.email);
      setInput(document.querySelector('input[name="password"]'), pw);
    });
    await click(top("Войти"));
  };
  await pressCombo();
  check("Открылось окно входа", document.body.textContent.includes("Вход для редактора"));
  await enterCredentials("wrong-password");
  check("Неверный пароль отклонён", document.body.textContent.includes("Проверьте почту и пароль редактора"));
  await enterCredentials(password);
  check("После входа открыт редактор", !!btn("Завершить") && !!btn("Оформление"));
  check("Страница публикации видна редактору", document.body.textContent.includes("Публикация на GitHub Pages"));
  check("Сессия входа не записана в браузер", localStorage.length <= 2 && w.sessionStorage.length === 0);

  // 2. Редактируем первый экран
  await click(btn("Изменить", all("header")[0]));
  check("Открылась модалка первого экрана", document.body.textContent.includes("Заголовок — первая строка"));
  const titleInput = field("Заголовок — первая строка");
  check("Поле заголовка найдено", !!titleInput);
  await act(async () => setInput(titleInput, "Книга сотрудника"));
  await click(top("Сохранить"));
  check("Заголовок сохранён в черновике", saved().hero?.titleStart === "Книга сотрудника", JSON.stringify(saved().hero?.titleStart));
  check("Заголовок обновился на странице", document.body.textContent.includes("Книга сотрудника"));
  check("Модалка закрылась", !document.body.textContent.includes("Заголовок — первая строка"));

  // 3. Переходим в раздел «Приказы» и правим шаг
  const sidebar = all("aside")[0];
  await click(btn("Приказы", sidebar));
  await wait();
  check("Открылся раздел «Приказы»", document.body.textContent.includes("Виды приказов и журнал"));
  const stepCard = [...document.querySelectorAll("h3")].find((e) => e.textContent === "Создайте документ")?.closest("div");
  await click(btn("Изменить", stepCard));
  check("Открылась модалка шага", document.body.textContent.includes("Редактирование шага"));
  await act(async () => setInput(field("Заголовок шага"), "Создайте приказ о зачислении"));
  await click(top("Сохранить"));
  const sec4 = saved().sections.find((s) => s.id === "orders");
  check("Шаг изменён", sec4.blocks[1].steps[0].title === "Создайте приказ о зачислении", sec4.blocks[1].steps[0].title);
  check("Текст шага обновился на странице", document.body.textContent.includes("Создайте приказ о зачислении"));

  // 4. Блок: добавляем шаг через модалку блока
  const blockHeading = [...document.querySelectorAll("h2")].find((e) => e.textContent === "Пошагово: приказ о зачислении")?.parentElement;
  await click(btn("Изменить", blockHeading));
  check("Открылась модалка блока", document.body.textContent.includes("Редактирование блока"));
  const stepsBefore = sec4.blocks[1].steps.length;
  await click(top("Добавить шаг"));
  // правим новый шаг во вложенной модалке
  await click(all("button[title='Редактировать шаг']").at(-1));
  check("Вложенная модалка шага открыта поверх", document.body.textContent.includes("Редактирование шага"));
  await act(async () => setInput(field("Заголовок шага"), "Новый шаг из теста"));
  await click(top("Сохранить"));
  check("Вложенная модалка закрылась", !document.body.textContent.includes("Редактирование шага"));
  await click(top("Сохранить"));
  const stepsAfter = saved().sections.find((s) => s.id === "orders").blocks[1].steps.length;
  check("Шаг добавлен в блок", stepsAfter === stepsBefore + 1, `${stepsBefore} → ${stepsAfter}`);

  // 5. Escape закрывает только верхнюю модалку
  await click(btn("Изменить", blockHeading));
  await click(all("button[title='Редактировать шаг']")[0]);
  const modalsOpen = all("form").length;
  await act(async () => {
    w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  check("Escape закрыл только верхнюю модалку", all("form").length === modalsOpen - 1, `${modalsOpen} → ${all("form").length}`);
  await act(async () => {
    w.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  check("Второй Escape закрыл модалку блока", all("form").length === 0);

  // 6. Удаление шага с подтверждением
  const step2 = [...document.querySelectorAll("h3")].find((e) => e.textContent === "Новый шаг из теста")?.closest("div");
  await click(step2.querySelector("button[title='Удалить']"));
  check("Появилось подтверждение удаления", document.body.textContent.includes("Удалить шаг?"));
  await click(btn("Удалить", all("form")[0]));
  const afterDelete = saved().sections.find((s) => s.id === "orders").blocks[1].steps.length;
  check("Шаг удалён", afterDelete === stepsBefore, String(afterDelete));

  // 7. Добавление раздела
  await click(btn("раздел", sidebar));
  await wait();
  check("Раздел добавлен и открыт", saved().sections.length === 9 && document.body.textContent.includes("Новый раздел"));
  check("Автоматически открылся редактор раздела", document.body.textContent.includes("Редактирование раздела"));
  await click(btn("Отмена"));
  check("Нумерация разделов пересчитана", saved().sections.map((s) => s.num).join(",") === "01,02,03,04,05,06,07,08,09");

  // 8. Сброс через управление содержанием
  await click(btn("Экспорт / импорт"));
  check("Открылось окно управления", document.body.textContent.includes("Управление содержанием"));
  await click(btn("Отменить правки в черновике"));
  await click(top("Отменить правки"));
  check("Контент вернулся к исходному", saved().hero?.titleStart === "Настольная книга" && saved().sections.length === 8);

  // 9. Глоссарий: добавить термин
  await click(btn("Глоссарий", all("aside")[0]));
  await wait();
  await click(btn("Добавить термин"));
  await act(async () => setInput(field("Термин"), "Тестовый термин"));
  await act(async () => setInput(field("Определение"), "Определение из теста"));
  await click(top("Сохранить"));
  check("Термин добавлен", saved().glossary.some((g) => g.term === "Тестовый термин"));

  // 10. Редактор макета окна
  await click(btn("Приказы", all("aside")[0]));
  await wait();
  const mockStep = [...document.querySelectorAll("h3")].find((e) => e.textContent === "Заполните табличную часть")?.closest("div");
  await click(btn("Макет", mockStep));
  check("Открылся редактор макета", document.body.textContent.includes("Редактирование макета окна"));
  check("Есть предпросмотр макета", document.body.textContent.includes("Предпросмотр"));
  await act(async () => setInput(field("Заголовок окна"), "Приказ о зачислении (тест)"));
  await click(top("Сохранить"));
  check("Заголовок макета сохранён", saved().mocks.orderForm.title === "Приказ о зачислении (тест)", saved().mocks.orderForm.title);

  // 11. Создание нового макета из шага
  await click(btn("Изменить", mockStep));
  // сначала снимаем текущий макет, чтобы появилась кнопка создания нового
  const mockSelect = all("form select")[0];
  await act(async () => {
    Object.getOwnPropertyDescriptor(w.HTMLSelectElement.prototype, "value").set.call(mockSelect, "");
    mockSelect.dispatchEvent(new w.Event("change", { bubbles: true }));
  });
  await click(top("Создать макет"));
  check("Создан новый макет и открыт его редактор", Object.keys(saved().mocks).length === 9);
  await click(top("Отмена"));
  await click(top("Сохранить"));
  const newMockStep = saved().sections.find((s) => s.id === "orders").blocks[1].steps.find((st) => st.title === "Заполните табличную часть");
  check("Новый макет привязан к шагу", !!newMockStep.mock && saved().mocks[newMockStep.mock]?.title === "Новый макет", String(newMockStep.mock));

  // 12. Импорт JSON через управление содержанием
  await click(btn("Экспорт / импорт"));
  const custom = { sections: [{ id: "custom", num: "01", icon: "Rocket", title: "Импортированный раздел", tagline: "из файла", minutes: 5, level: "обзорно", intro: "", blocks: [] }] };
  await act(async () => setInput(field("Или вставьте JSON сюда"), JSON.stringify(custom)));
  await click(btn("Применить вставленный JSON"));
  check("Импорт заменил содержание", saved().sections.length === 1 && saved().sections[0].title === "Импортированный раздел");
  check("Недостающие поля взяты из эталона", Array.isArray(saved().glossary) && saved().glossary.length === 20);

  // 13. Тест: добавление вопроса
  await click(btn("Экспорт / импорт"));
  await click(btn("Отменить правки в черновике"));
  await click(top("Отменить правки"));
  await click(btn("Тест", all("aside")[0]));
  await wait();
  await click(btn("Добавить вопрос"));
  const qForm = all("form")[0];
  const qInputs = [...qForm.querySelectorAll("input")];
  await act(async () => setInput(qForm.querySelector("textarea"), "Что нужно сделать перед проведением приказа?"));
  await act(async () => setInput(qInputs[0], "Проверить основание и состав"));
  await act(async () => setInput(qInputs[1], "Ничего"));
  await click(top("Сохранить"));
  const lastQ = saved().quiz.at(-1);
  check("Вопрос добавлен в тест", saved().quiz.length === 9 && lastQ.options[0] === "Проверить основание и состав" && lastQ.answer === 0, JSON.stringify(lastQ));

  // 14. Оформление: готовая тема и тумблеры
  await click(btn("Оформление", all("div")[0].parentElement.querySelector("div")));
  await wait(120);
  check("Открылось окно оформления", document.body.textContent.includes("Готовые темы"));
  await click(btn("Кобальт"));
  await wait(120);
  check("Тема сохранена", saved().theme?.name === "Кобальт", String(saved().theme?.name));
  check("CSS-переменные обновлены", document.documentElement.style.getPropertyValue("--color-brand") === "#4d9bff", document.documentElement.style.getPropertyValue("--color-brand"));
  await click(top("Детали"));
  await click(toggleIn("Зернистость (шум)"));
  check("Тумблер шума применён сразу", saved().theme?.noise === false);
  await click(top("Готово"));
  check("После закрытия тема осталась", document.documentElement.dataset.texture === "dots" || document.documentElement.dataset.texture === "grid");

  // 15. Главная страница: структура
  await click(btn("Главная страница"));
  await wait(120);
  check("Открылась настройка главной", document.body.textContent.includes("Что показывать на обзоре"));
  await click(toggleIn("Бегущая строка"));
  await click(top("Готово"));
  check("Флаг главной сохранён", saved().home?.ticker === false);
  check("Бегущая строка скрыта на странице", !document.querySelector(".animate-marquee"));

  // Ошибка сети оставляет черновик открытым. Успешная публикация завершает сеанс.
  const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0c0AAAAASUVORK5CYII=";
  await act(async () => app.update((draft) => { draft.mocks.orderForm.screenshot = { dataUrl }; }));
  check("До публикации скриншот остался в черновике", row.content === null && screenshots.size === 0);

  const publishDraft = async () => {
    await click(btn("Опубликовать и выйти"));
    const deadline = Date.now() + 5000;
    while (app.publishing && Date.now() < deadline) await wait(25);
    if (app.publishing) throw new Error("Публикация не завершилась");
  };
  failUpload = true;
  await publishDraft();
  check("Ошибка загрузки скриншота сохранила черновик",
    row.content === null && saved().mocks.orderForm.screenshot.dataUrl === dataUrl
    && document.body.textContent.includes("Не удалось загрузить скриншот"));

  failUpload = false;
  failPublish = true;
  await publishDraft();
  check("После ошибки публикации черновик остался", row.content === null && saved().theme.name === "Кобальт");
  check("Ошибка видна редактору", document.body.textContent.includes("Не удалось подтвердить публикацию"));

  failPublish = false;
  await publishDraft();
  check("Тема и настройки главной опубликованы одной версией",
    row.revision === 1 && row.content.theme.name === "Кобальт" && row.content.home.ticker === false);
  const image = row.content.mocks.orderForm.screenshot;
  check("Повторная публикация использовала уже загруженный файл",
    screenshots.size === 1 && screenshots.has(image.path) && !("dataUrl" in image));
  check("Публикация завершила сеанс", signOuts === 1 && !btn("Оформление") && !btn("Опубликовать и выйти"));

  await pressCombo();
  check("Повторный вход требует пароль", !!document.querySelector('input[name="password"]'));
  await enterCredentials(password);
  check("Редактор заново загрузил опубликованную версию", saved().theme.name === "Кобальт" && !!btn("Завершить"));
  await click(btn("Завершить"));
  check("Выход без правок закрыл редактор", signOuts === 2 && !btn("Оформление") && row.revision === 1);

  console.log(failed ? `\nПровалено проверок: ${failed}` : "\nВсе сценарии редактирования пройдены");
} catch (e) {
  failed++;
  console.log("ОШИБКА СЦЕНАРИЯ:", e.message);
  console.log(e.stack?.split("\n").slice(0, 6).join("\n"));
} finally {
  if (root) await act(async () => root.unmount());
  w.close();
  await vite.close();
}
process.exit(failed ? 1 : 0);

import { defaultContent, type ContentData } from "../data/content";

/** Собирает черновик с новым учебным содержанием на основе текущей версии сайта. */
export function withManualCurriculum(current: ContentData): ContentData {
  const content = structuredClone(defaultContent);
  const start = current.sections.find((section) => section.id === "start");
  if (start) content.sections[0] = { ...start, num: content.sections[0].num };
  return {
    ...current,
    sections: content.sections,
    mocks: start ? current.mocks : { ...content.mocks, ...current.mocks },
    hero: { ...current.hero, description: content.hero.description },
    howto: content.howto,
    philosophy: content.philosophy,
    footer: { ...current.footer, line2: content.footer.line2 },
    tickerItems: content.tickerItems,
    glossary: content.glossary,
    hotkeys: content.hotkeys,
    faq: content.faq,
    checklist: content.checklist,
    quiz: content.quiz,
    services: current.services.map((service) => {
      const standard = content.services.find(({ id }) => id === service.id);
      if (!standard || service.id === "deploy") return service;
      return { ...service, title: standard.title, desc: standard.desc };
    }),
  };
}

export type Lang = 'uk' | 'en';
export type Text = string | { uk?: string; en?: string };

export const LANGS: Lang[] = ['uk', 'en'];

/** Pick the text for a language, falling back to the other language. */
export function t(value: Text | undefined | null, lang: Lang): string {
  if (value == null) return '';
  if (typeof value === 'string') return typo(value);
  const other: Lang = lang === 'uk' ? 'en' : 'uk';
  return typo(value[lang] ?? value[other] ?? '');
}

/** True when the text exists in the requested language (not only as a fallback). */
export function has(value: Text | undefined | null, lang: Lang): boolean {
  if (value == null) return false;
  if (typeof value === 'string') return true;
  return Boolean(value[lang]);
}

const NBSP = ' ';

/** House typography: en dash instead of em dash, no-break spaces before units. */
export function typo(s: string): string {
  return s
    .replace(/—/g, '–')
    .replace(/ (%|мм|см|м²|хв|тис\.|млрд|km|mm|cm|min)(?=[\s,.;:)]|$)/g, `${NBSP}$1`)
    .replace(/(\d) (\d{3})(?!\d)/g, `$1${NBSP}$2`);
}

/* ------------------------------------------------------------------ pages */

export type PageKey =
  | 'home'
  | 'project'
  | 'method'
  | 'publications'
  | 'talks'
  | 'timeline'
  | 'team';

export const PAGE_SLUGS: Record<PageKey, string> = {
  home: '',
  project: 'project/',
  method: 'method/',
  publications: 'publications/',
  talks: 'talks/',
  timeline: 'timeline/',
  team: 'team/',
};

/** Sheet numbers for the drawing title block in the footer. */
export const SHEET: Record<PageKey, number> = {
  home: 1,
  project: 2,
  method: 3,
  publications: 4,
  talks: 5,
  timeline: 6,
  team: 7,
};
export const SHEETS_TOTAL = 7;

const BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : import.meta.env.BASE_URL + '/';

/** Site-relative URL with the deployment base path (e.g. /repo-name/). */
export function u(path = ''): string {
  return BASE + path.replace(/^\//, '');
}

export function pagePath(key: PageKey, lang: Lang): string {
  return u((lang === 'en' ? 'en/' : '') + PAGE_SLUGS[key]);
}

/** Ukrainian plural: 1 публікація, 2 публікації, 5 публікацій */
export function pluralUk(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/* ------------------------------------------------------------------ dates */

const MONTHS_UK_GEN = [
  'січня', 'лютого', 'березня', 'квітня', 'травня', 'червня',
  'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня',
];
const MONTHS_UK_NOM = [
  'січень', 'лютий', 'березень', 'квітень', 'травень', 'червень',
  'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-03-26" -> "26 березня 2026"; "2026-02" -> "лютий 2026"; "2026" -> "2026" */
export function formatDate(d: string, lang: Lang): string {
  const [y, m, day] = d.split('-');
  if (!m) return y;
  const mi = Number(m) - 1;
  if (!day) {
    return lang === 'uk' ? `${MONTHS_UK_NOM[mi]} ${y}` : `${MONTHS_EN[mi]} ${y}`;
  }
  const dd = String(Number(day));
  return lang === 'uk'
    ? `${dd}${NBSP}${MONTHS_UK_GEN[mi]} ${y}`
    : `${dd}${NBSP}${MONTHS_EN[mi]} ${y}`;
}

/** Range of two ISO dates, shortened when they share month/year. */
export function formatRange(a: string, b: string | undefined, lang: Lang): string {
  if (!b || a === b) return formatDate(a, lang);
  const [ya, ma, da] = a.split('-');
  const [yb, mb, db] = b.split('-');
  if (da && db && ya === yb && ma === mb) {
    const mi = Number(ma) - 1;
    const month = lang === 'uk' ? MONTHS_UK_GEN[mi] : MONTHS_EN[mi];
    return `${Number(da)}–${Number(db)}${NBSP}${month} ${ya}`;
  }
  return `${formatDate(a, lang)} – ${formatDate(b, lang)}`;
}

/** Compact numeric date for data labels: 2026-03-26 -> 26.03.2026, 2026-02 -> 02.2026 */
export function numericDate(d: string): string {
  const [y, m, day] = d.split('-');
  if (day) return `${day}.${m}.${y}`;
  if (m) return `${m}.${y}`;
  return y;
}

/** Build date (UTC), used for stage status and the title block. */
export const BUILD_DATE = new Date().toISOString().slice(0, 10);

/** Compare ISO-like dates of mixed precision. End-of-period for partial dates. */
export function endOf(d: string): string {
  const parts = d.split('-');
  if (parts.length === 3) return d;
  if (parts.length === 2) return `${d}-31`;
  return `${d}-12-31`;
}
export function startOf(d: string): string {
  const parts = d.split('-');
  if (parts.length === 3) return d;
  if (parts.length === 2) return `${d}-01`;
  return `${d}-01-01`;
}

export function phase(start: string, end: string | undefined, today = BUILD_DATE): 'done' | 'current' | 'planned' {
  if (startOf(start) > today) return 'planned';
  if (endOf(end ?? start) < today) return 'done';
  return 'current';
}

/* ------------------------------------------------------------------ UI strings */

export const ui = {
  uk: {
    siteName: 'Перевірений двійник',
    siteTag: 'AI-агенти для верифікації цифрових двійників пошкоджених обʼєктів',
    skip: 'Перейти до змісту',
    navLabel: 'Розділи сайту',
    menu: 'Меню',
    langSwitch: 'English',
    langSwitchLabel: 'Англійська версія сторінки',
    nav: {
      home: 'Головна',
      project: 'Проєкт',
      method: 'Метод',
      publications: 'Публікації',
      talks: 'Доповіді',
      timeline: 'Хроніка',
      team: 'Команда',
    } as Record<PageKey, string>,
    researchCode: 'НДР',
    sheet: 'Аркуш',
    sheets: 'Аркушів',
    stampProject: 'Проєкт',
    stampReg: 'Держреєстрація',
    stampContractor: 'Виконавець',
    stampCustomer: 'Замовник',
    stampUpdated: 'Оновлено',
    stampLang: 'Мова',
    contractorShort: 'КНУБА',
    customerShort: 'МОН України',
    footerNote: 'Сайт проєкту наукового дослідження. Тексти публікацій належать їхнім авторам і видавцям.',
    // publications
    pubTypes: {
      journal: 'Стаття в журналі',
      conference: 'Стаття в працях конференції',
      proceedings: 'Тези, матеріали конференції',
    } as Record<string, string>,
    pubTypesPlural: {
      journal: 'Журнали',
      conference: 'Праці конференцій',
      proceedings: 'Тези',
    } as Record<string, string>,
    langNames: { uk: 'українською', en: 'англійською' } as Record<string, string>,
    langBadge: { uk: 'UK', en: 'EN' } as Record<string, string>,
    all: 'Усі',
    filterLabel: 'Тип публікації',
    shown: 'Показано',
    of: 'з',
    related: 'Споріднена робота команди',
    ack: 'У статті зазначено проєкт 0126U001450',
    openPdf: 'PDF',
    openAccess: 'Відкритий доступ',
    official: 'Сторінка статті',
    doi: 'DOI',
    bibtex: 'BibTeX',
    copyBibtex: 'Копіювати BibTeX',
    copied: 'BibTeX скопійовано',
    copyFailed: 'Не вдалося скопіювати, виділіть текст вручну',
    showBibtex: 'Показати BibTeX',
    pages: 'с.',
    issueNo: '№',
    vol: 'т.',
    authors: 'Автори',
    teamMember: 'учасник команди проєкту',
    mediaKinds: {
      popular: 'Науково-популярна стаття',
      interview: 'Інтервʼю',
      news: 'Новина в медіа',
    } as Record<string, string>,
    readArticle: 'Читати статтю',
    originalTitle: 'Назва в оригіналі',
    // talks
    talkKinds: {
      talk: 'Доповідь',
      conference: 'Конференція',
      seminar: 'Семінар',
      other: 'Подія',
    } as Record<string, string>,
    speakers: 'Доповідачі',
    panel: 'Секція',
    readNews: 'Новина на сайті',
    relatedPubs: 'Публікації',
    slides: 'Слайди доповіді',
    photos: 'Фото з події',
    // timeline
    kinds: {
      milestone: 'Віха',
      stage: 'Етап',
      report: 'Звіт',
      news: 'Новина',
      media: 'Науково-популярна стаття',
      publication: 'Публікація',
      talk: 'Доповідь',
      conference: 'Конференція',
      seminar: 'Семінар',
      other: 'Подія',
    } as Record<string, string>,
    planned: 'заплановано',
    current: 'триває',
    done: 'завершено',
    stage: 'Етап',
    more: 'Уся хроніка',
    // condition scale
    condTitle: 'Категорія технічного стану',
    cond: {
      0: 'не обстежено',
      1: 'нормальний',
      2: 'задовільний',
      3: 'непридатний до нормальної експлуатації',
      4: 'аварійний',
    } as Record<number, string>,
  },
  en: {
    siteName: 'Verified Twin',
    siteTag: 'AI agents verifying digital twins of damaged infrastructure',
    skip: 'Skip to content',
    navLabel: 'Site sections',
    menu: 'Menu',
    langSwitch: 'Українська',
    langSwitchLabel: 'Ukrainian version of this page',
    nav: {
      home: 'Home',
      project: 'Project',
      method: 'Method',
      publications: 'Publications',
      talks: 'Talks',
      timeline: 'Timeline',
      team: 'Team',
    } as Record<PageKey, string>,
    researchCode: 'R&D',
    sheet: 'Sheet',
    sheets: 'Sheets',
    stampProject: 'Project',
    stampReg: 'State registration',
    stampContractor: 'Contractor',
    stampCustomer: 'Customer',
    stampUpdated: 'Updated',
    stampLang: 'Language',
    contractorShort: 'KNUBA',
    customerShort: 'Ministry of Education and Science of Ukraine',
    footerNote: 'Website of a research project. Papers remain the property of their authors and publishers.',
    pubTypes: {
      journal: 'Journal article',
      conference: 'Conference paper',
      proceedings: 'Conference abstract',
    } as Record<string, string>,
    pubTypesPlural: {
      journal: 'Journals',
      conference: 'Conference papers',
      proceedings: 'Abstracts',
    } as Record<string, string>,
    langNames: { uk: 'in Ukrainian', en: 'in English' } as Record<string, string>,
    langBadge: { uk: 'UK', en: 'EN' } as Record<string, string>,
    all: 'All',
    filterLabel: 'Publication type',
    shown: 'Showing',
    of: 'of',
    related: 'Related work by the team',
    ack: 'Acknowledges project 0126U001450',
    openPdf: 'PDF',
    openAccess: 'Open access',
    official: 'Article page',
    doi: 'DOI',
    bibtex: 'BibTeX',
    copyBibtex: 'Copy BibTeX',
    copied: 'BibTeX copied',
    copyFailed: 'Could not copy, please select the text manually',
    showBibtex: 'Show BibTeX',
    pages: 'pp.',
    issueNo: 'No.',
    vol: 'vol.',
    authors: 'Authors',
    teamMember: 'project team member',
    mediaKinds: {
      popular: 'Popular science article',
      interview: 'Interview',
      news: 'Media news',
    } as Record<string, string>,
    readArticle: 'Read the article',
    originalTitle: 'Original title',
    talkKinds: {
      talk: 'Talk',
      conference: 'Conference',
      seminar: 'Seminar',
      other: 'Event',
    } as Record<string, string>,
    speakers: 'Speakers',
    panel: 'Session',
    readNews: 'News item on',
    relatedPubs: 'Publications',
    slides: 'Slides from the talk',
    photos: 'Photos from the event',
    kinds: {
      milestone: 'Milestone',
      stage: 'Stage',
      report: 'Report',
      news: 'News',
      media: 'Popular science article',
      publication: 'Publication',
      talk: 'Talk',
      conference: 'Conference',
      seminar: 'Seminar',
      other: 'Event',
    } as Record<string, string>,
    planned: 'planned',
    current: 'in progress',
    done: 'completed',
    stage: 'Stage',
    more: 'Full timeline',
    condTitle: 'Technical condition category',
    cond: {
      0: 'not inspected',
      1: 'normal',
      2: 'satisfactory',
      3: 'unsuitable for normal operation',
      4: 'emergency',
    } as Record<number, string>,
  },
} as const;

export function strings(lang: Lang) {
  return ui[lang];
}

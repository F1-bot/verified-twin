import { getCollection, type CollectionEntry } from 'astro:content';
import { t, type Lang } from './i18n';

export type Pub = CollectionEntry<'publications'>;
export type Member = CollectionEntry<'team'>;

export async function getPublications(): Promise<Pub[]> {
  const all = await getCollection('publications');
  return all.sort((a, b) => {
    const da = a.data.date ?? String(a.data.year);
    const db = b.data.date ?? String(b.data.year);
    if (da !== db) return da < db ? 1 : -1;
    return a.id < b.id ? -1 : 1;
  });
}

export async function getTeam(): Promise<Member[]> {
  const all = await getCollection('team');
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** "Мацієвський, Олексій Олегович" -> "Мацієвський О. О." */
export function shortName(full: string): string {
  const [surname, given = ''] = full.split(',').map((s) => s.trim());
  const initials = given
    .split(/[\s]+/)
    .filter(Boolean)
    .map((g) =>
      g
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + '.')
        .join('-'),
    )
    .join(' ');
  return initials ? `${surname} ${initials}` : surname;
}

/** Authors for display in the given UI language. */
export function displayAuthors(pub: Pub, lang: Lang): string[] {
  const list = lang === 'en' && pub.data.authors_latin ? pub.data.authors_latin : pub.data.authors;
  return list.map(shortName);
}

/** Surnames of team members in both scripts, for highlighting in author lists. */
export function teamSurnames(team: Member[]): Set<string> {
  const set = new Set<string>();
  for (const m of team) {
    const s = m.data.short;
    if (typeof s === 'string') set.add(s);
    else if (s) {
      if (s.uk) set.add(s.uk);
      if (s.en) set.add(s.en);
    }
  }
  return set;
}

export function isTeam(authorShort: string, surnames: Set<string>): boolean {
  const surname = authorShort.split(/[\s\u00A0]+/)[0];
  return surnames.has(surname);
}

/** ORCID iD URL by surname (both scripts), only for members whose ORCID is recorded in team.yaml. */
export function orcidBySurname(team: Member[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const m of team) {
    if (!m.data.orcid) continue;
    const url = `https://orcid.org/${m.data.orcid}`;
    const s = m.data.short;
    for (const name of typeof s === 'string' ? [s] : [s?.uk, s?.en]) if (name) map.set(name, url);
  }
  return map;
}

/** schema.org Person for an author name like "Bosenko I."; adds the ORCID iD for team members. */
export function authorPerson(authorShort: string, orcids: Map<string, string>) {
  const orcid = orcids.get(authorShort.split(/[\s\u00A0]+/)[0]);
  return { '@type': 'Person', name: authorShort, ...(orcid ? { sameAs: orcid } : {}) };
}

export function doiUrl(doi: string): string {
  return `https://doi.org/${doi}`;
}

/* ------------------------------------------------------------------ BibTeX */

function bibEscape(s: string): string {
  return s.replace(/([&%$#_])/g, '\\$1');
}

/** BibTeX entry. Uses the English/Latin metadata when present (it matches Crossref). */
export function bibtex(pub: Pub): string {
  const d = pub.data;
  const authors = (d.authors_latin ?? d.authors).join(' and ');
  const title = t(d.title, 'en');
  const venue = t(d.venue, 'en');
  const pages = d.pages?.replace(/[–—-]+/g, '--');
  const fields: [string, string | number | undefined][] = [];
  let kind = 'inproceedings';
  fields.push(['author', authors]);
  fields.push(['title', `{${title}}`]);
  if (d.type === 'journal') {
    kind = 'article';
    fields.push(['journal', venue]);
    if (d.volume) fields.push(['volume', d.volume]);
    if (d.issue) fields.push(['number', d.issue]);
  } else {
    fields.push(['booktitle', venue]);
    if (d.volume) fields.push(['volume', d.volume]);
  }
  if (pages) fields.push(['pages', pages]);
  fields.push(['year', d.year]);
  if (d.publisher) fields.push(['publisher', d.publisher === 'КНУБА' ? 'KNUBA' : d.publisher]);
  if (d.issn) fields.push(['issn', d.issn]);
  if (d.doi) fields.push(['doi', d.doi]);
  if (!d.doi && d.url) fields.push(['url', d.url]);
  fields.push(['language', d.language === 'uk' ? 'ukrainian' : 'english']);

  const body = fields
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `  ${k.padEnd(9)} = {${bibEscape(String(v))}}`)
    .join(',\n');
  return `@${kind}{${pub.id},\n${body}\n}`;
}

import { getCollection, getEntry } from 'astro:content';
import { type Lang, type Text, phase, startOf, u } from './i18n';
import { getPublications } from './publications';

export type Status = 'done' | 'current' | 'planned';

export interface TLItem {
  id: string;
  date: string;
  dateEnd?: string;
  kind: string;
  title: Text;
  text?: Text;
  href?: string;
  status: Status;
}

export interface Stage {
  n: number;
  start: string;
  end: string;
  uk: string;
  en: string;
  report: { uk: string; en: string };
  status: Status;
}

export async function getStages(): Promise<Stage[]> {
  const entry = await getEntry('project', 'stages');
  const items = ((entry?.data as any)?.items ?? []) as Omit<Stage, 'status'>[];
  return items.map((st) => ({ ...st, status: phase(st.start, st.end) }));
}

/** All dated items: timeline.yaml + stages + publications + media + talks, oldest first. */
export async function getTimeline(lang: Lang): Promise<TLItem[]> {
  const out: TLItem[] = [];
  const prefix = lang === 'en' ? 'en/' : '';

  for (const e of await getCollection('timeline')) {
    out.push({
      id: e.id,
      date: e.data.date,
      dateEnd: e.data.date_end,
      kind: e.data.kind,
      title: e.data.title,
      text: e.data.text,
      href: e.data.link,
      status: phase(e.data.date, e.data.date_end),
    });
  }

  for (const st of await getStages()) {
    out.push({
      id: `stage-${st.n}`,
      date: st.start,
      dateEnd: st.end,
      kind: 'stage',
      title: { uk: `Етап ${st.n}. ${st.uk}`, en: `Stage ${st.n}. ${st.en}` },
      status: st.status,
    });
    out.push({
      id: `report-${st.n}`,
      date: st.end,
      kind: 'report',
      title: {
        uk: `${st.report.uk} за етапом ${st.n}`,
        en: `${st.report.en}, stage ${st.n}`,
      },
      status: phase(st.end, st.end) === 'done' ? 'done' : 'planned',
    });
  }

  // only work on the project's topics; related papers stay on the publications page
  for (const p of (await getPublications()).filter((x) => x.data.relation === 'project')) {
    out.push({
      id: `pub-${p.id}`,
      date: p.data.date ?? String(p.data.year),
      kind: 'publication',
      title: p.data.title,
      text: p.data.venue_short ?? p.data.venue,
      href: u(`${prefix}publications/#${p.id}`),
      status: 'done',
    });
  }

  for (const m of await getCollection('media')) {
    out.push({
      id: `media-${m.id}`,
      date: m.data.date,
      kind: 'media',
      title: m.data.title,
      text: m.data.outlet,
      href: u(`${prefix}publications/#${m.id}`),
      status: 'done',
    });
  }

  // a conference known only from a related paper is not a project event
  const related = new Set((await getPublications()).filter((x) => x.data.relation === 'related').map((x) => x.id));
  for (const tk of await getCollection('talks')) {
    const pubs = tk.data.publications;
    if (pubs.length > 0 && pubs.every((id: string) => related.has(id))) continue;
    out.push({
      id: `talk-${tk.id}`,
      date: tk.data.date,
      dateEnd: tk.data.date_end,
      kind: tk.data.kind,
      title: tk.data.kind === 'talk' && tk.data.title ? tk.data.title : tk.data.event,
      text: tk.data.kind === 'talk' ? tk.data.event : tk.data.place,
      href: u(`${prefix}talks/#${tk.id}`),
      status: phase(tk.data.date, tk.data.date_end),
    });
  }

  const rank: Record<string, number> = { milestone: 0, stage: 1, talk: 2, conference: 3, publication: 4, media: 5, news: 5, report: 6 };
  return out.sort((a, b) => {
    const da = startOf(a.date);
    const db = startOf(b.date);
    if (da !== db) return da < db ? -1 : 1;
    return (rank[a.kind] ?? 9) - (rank[b.kind] ?? 9);
  });
}

/**
 * Reads the release notes feed (`/feed/<audience>/<locale>.json`). Used by the build and in the browser.
 * The feed may gain fields and values, so unknown ones are ignored and a broken entry never breaks the page.
 */
export const AUDIENCES = ['operator', 'skipper'] as const;
export type Audience = (typeof AUDIENCES)[number];

export const ENTRY_TYPES = ['new', 'improved', 'fixed', 'removed', 'security'] as const;

export interface ChangelogEntry {
  /** One of ENTRY_TYPES. Anything else is shown without a label. */
  type: string;
  /** Language of the text: English when there is no translation. */
  locale: string;
  /** Plain text, never HTML or Markdown. */
  text: string;
}

export interface Feed {
  schema: 1;
  products: { id: string; name: string }[];
  /** Newest first. */
  releases: { product: string; released_on: string; entries: ChangelogEntry[] }[];
}

export interface ChangelogDay {
  /** YYYY-MM-DD */
  day: string;
  releases: { product: string; entries: ChangelogEntry[] }[];
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;
const objects = (value: unknown): Json[] => (Array.isArray(value) ? value.filter(isObject) : []);
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

/** null: not a feed this page can read (an error page, another schema). An empty feed is a valid one. */
export function parseFeed(data: unknown): Feed | null {
  if (!isObject(data) || data.schema !== 1 || !Array.isArray(data.releases)) return null;

  return {
    schema: 1,
    products: objects(data.products).map(({ id, name }) => ({ id: text(id), name: text(name) })),
    releases: objects(data.releases)
      .map(({ product, released_on, entries }) => ({
        product: text(product),
        released_on: text(released_on),
        entries: objects(entries)
          .map((entry) => ({
            type: text(entry.type),
            locale: /^[a-z]{2}$/.test(text(entry.locale)) ? text(entry.locale) : 'en',
            text: text(entry.text),
          }))
          .filter((entry) => entry.text),
      }))
      .filter(({ released_on, entries }) => isDay(released_on) && entries.length > 0),
  };
}

/** The releases by the day customers got them, newest day first. The order within a day stays as in the feed. */
export function groupByDay(feed: Feed): ChangelogDay[] {
  const names = new Map(feed.products.map(({ id, name }) => [id, name]));
  const days = new Map<string, ChangelogDay>();

  for (const { product, released_on: day, entries } of feed.releases) {
    if (!days.has(day)) days.set(day, { day, releases: [] });
    days.get(day)!.releases.push({ product: names.get(product) ?? '', entries });
  }
  return [...days.values()].sort((a, b) => b.day.localeCompare(a.day));
}

/** In UTC, so that nobody sees the day before or after. */
export const formatDay = (day: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day));

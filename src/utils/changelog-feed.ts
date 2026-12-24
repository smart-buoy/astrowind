import { languages, defaultLang } from '~/i18n/ui';
import { isChangelogEnabled } from './changelog-switch';
import { AUDIENCES, groupByDay, parseFeed, type Audience, type ChangelogDay, type Feed } from './changelog';

/** Build only. CHANGELOG_FEED_URL points a local build at another feed, for example at sample files. */
const FEED_URL = process.env.CHANGELOG_FEED_URL || new URL('/feed', import.meta.env.SITE).href;
/** Written by src/changelog/data.json.ts: the data of the last build, for when the feed cannot be read. */
const LAST_GOOD_URL = new URL('/changelog.json', import.meta.env.SITE).href;

const LOCALES = Object.keys(languages);

async function fetchJson(url: string): Promise<unknown> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    return await response.json();
  } catch (error) {
    console.warn(`[changelog] Cannot read ${url}:`, error instanceof Error ? error.message : error);
    return null;
  }
}

async function load(): Promise<Record<string, Feed>> {
  const keys = AUDIENCES.flatMap((audience) => LOCALES.map((locale) => `${audience}/${locale}`));
  const feeds = await Promise.all(keys.map(async (key) => parseFeed(await fetchJson(`${FEED_URL}/${key}.json`))));
  const lastGood = feeds.includes(null) ? ((await fetchJson(LAST_GOOD_URL)) as Record<string, unknown> | null) : null;

  return Object.fromEntries(
    keys.flatMap((key, index) => {
      const feed = feeds[index] ?? parseFeed(lastGood?.[key]);
      return feed ? [[key, feed]] : [];
    })
  );
}

let feeds: ReturnType<typeof load> | undefined;
/** Every feed that could be read, by `<audience>/<locale>`. Loaded once per build; never throws. */
export const getFeeds = () => (feeds ??= load());

/** The changelog of one language. A language whose feed is missing shows the English one. */
export async function getChangelog(lang: string): Promise<{ audience: Audience; days: ChangelogDay[] }[]> {
  const all = await getFeeds();
  return AUDIENCES.map((audience) => {
    const feed = all[`${audience}/${lang}`] ?? all[`${audience}/${defaultLang}`];
    return { audience, days: feed ? groupByDay(feed) : [] };
  });
}

/**
 * False until there is something to show in every language: no page, no footer link, nothing in the sitemap.
 * Always false when the changelog is off, and then nothing is loaded.
 */
export async function hasChangelog(): Promise<boolean> {
  if (!isChangelogEnabled()) return false;
  const all = await Promise.all(LOCALES.map(getChangelog));
  return all.every((audiences) => audiences.some(({ days }) => days.length > 0));
}

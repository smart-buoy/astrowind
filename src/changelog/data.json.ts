import type { APIRoute } from 'astro';
import { getFeeds } from '~/utils/changelog-feed';

/** The last good data, read by the next build when the feed is not available. */
export const GET: APIRoute = async () => Response.json(await getFeeds());

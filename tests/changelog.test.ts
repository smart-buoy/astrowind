import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDay, groupByDay, parseFeed } from '../src/utils/changelog.ts';

const release = (product: string, released_on: string, ...texts: string[]) => ({
  product,
  released_on,
  entries: texts.map((text) => ({ type: 'new', locale: 'de', text })),
});
const feed = (releases: unknown[], more = {}) => ({
  schema: 1,
  products: [
    { id: 'app', name: 'Example App' },
    { id: 'web', name: 'Example Web' },
  ],
  releases,
  ...more,
});

test('what is not a feed is null, so that the last good one stays', () => {
  for (const data of [null, undefined, '<!doctype html>', 1, [], {}, { schema: 1 }, feed([], { schema: 2 })]) {
    assert.equal(parseFeed(data), null);
  }
});

test('an empty feed is a feed', () => {
  assert.deepEqual(groupByDay(parseFeed(feed([]))!), []);
});

test('groups by day, newest first, and keeps the order within a day', () => {
  const days = groupByDay(
    parseFeed(
      feed([
        release('app', '2031-05-02', 'c'),
        release('web', '2031-05-02', 'b1', 'b2'),
        release('app', '2031-04-30', 'a'),
        release('app', '2031-05-01', 'late'),
      ])
    )!
  );
  assert.deepEqual(
    days.map(({ day }) => day),
    ['2031-05-02', '2031-05-01', '2031-04-30']
  );
  assert.deepEqual(
    days[0].releases.map(({ product, entries }) => [product, entries.map(({ text }) => text)]),
    [
      ['Example App', ['c']],
      ['Example Web', ['b1', 'b2']],
    ]
  );
});

test('ignores unknown fields and leaves out only what is broken', () => {
  const parsed = parseFeed(
    feed(
      [
        null,
        { product: 'app' },
        release('app', 'soon', 'x'),
        release('app', '2031-99-99', 'x'),
        release('app', '2031-05-01'),
        {
          product: 'later',
          released_on: '2031-05-01',
          extra: true,
          entries: [
            { type: 'magic', locale: 'en', text: '<b>1 < 2</b>' },
            { type: 'new' },
            { type: 'fixed', text: 'y' },
          ],
        },
      ],
      { extra: {} }
    )
  )!;
  assert.deepEqual(groupByDay(parsed), [
    {
      day: '2031-05-01',
      releases: [
        {
          product: '',
          entries: [
            { type: 'magic', locale: 'en', text: '<b>1 < 2</b>' },
            { type: 'fixed', locale: 'en', text: 'y' },
          ],
        },
      ],
    },
  ]);
});

test('what was parsed can be stored and parsed again', () => {
  const parsed = parseFeed(feed([release('app', '2031-05-01', 'x')]));
  assert.deepEqual(parseFeed(JSON.parse(JSON.stringify(parsed))), parsed);
});

test('shows the day of the feed in every time zone', () => {
  assert.equal(formatDay('2031-05-01', 'en'), 'May 1, 2031');
  assert.equal(formatDay('2031-05-01', 'de'), '1. Mai 2031');
});

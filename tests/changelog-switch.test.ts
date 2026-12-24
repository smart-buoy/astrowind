import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isChangelogEnabled } from '../src/utils/changelog-switch.ts';

const withVariable = (value: string | undefined) => {
  delete process.env.CHANGELOG_ENABLED;
  if (value !== undefined) process.env.CHANGELOG_ENABLED = value;
  return isChangelogEnabled();
};

test('on only for exactly "true"', () => {
  assert.equal(withVariable('true'), true);
});

test('off when unset, "false" or anything else', () => {
  for (const value of [undefined, 'false', '', '1', 'TRUE', 'True', ' true', 'true ', 'yes', 'on']) {
    assert.equal(withVariable(value), false, String(value));
  }
});

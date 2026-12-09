import test from 'node:test';
import assert from 'node:assert/strict';
import { STARTS_AT, ENDS_AT, getCountdown } from '../public/countdown.js';

test('starts at 24 hours and uses one fixed deadline', () => {
  assert.equal(ENDS_AT - STARTS_AT, 86400000);
  assert.deepEqual(getCountdown(STARTS_AT).values, ['24', '00', '00']);
  assert.deepEqual(getCountdown(STARTS_AT + 1000).values, ['23', '59', '59']);
});

test('rolls minutes and hours correctly', () => {
  assert.deepEqual(getCountdown(ENDS_AT - 3600000).values, ['01', '00', '00']);
  assert.deepEqual(getCountdown(ENDS_AT - 3599000).values, ['00', '59', '59']);
  assert.deepEqual(getCountdown(ENDS_AT - 60000).values, ['00', '01', '00']);
  assert.deepEqual(getCountdown(ENDS_AT - 59000).values, ['00', '00', '59']);
});

test('survives delayed ticks and reloads without accumulating drift', () => {
  const now = STARTS_AT + 7 * 3600000 + 12345;
  assert.deepEqual(getCountdown(now).values, ['16', '59', '48']);
  assert.deepEqual(getCountdown(now), getCountdown(now));
  assert.equal(getCountdown(now + 5000).totalSeconds, getCountdown(now).totalSeconds - 5);
});

test('stops at zero, never becomes negative, and keeps the final second', () => {
  assert.deepEqual(getCountdown(ENDS_AT - 1).values, ['00', '00', '01']);
  assert.deepEqual(getCountdown(ENDS_AT).values, ['00', '00', '00']);
  assert.equal(getCountdown(ENDS_AT + 86400000).totalSeconds, 0);
  assert.equal(getCountdown(STARTS_AT - 86400000).totalSeconds, 86400);
});

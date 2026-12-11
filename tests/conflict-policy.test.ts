import { describe, expect, test } from 'vitest';
import {
  attemptDelayMs,
  isStrategy,
  planRestoration,
  totalLadderMs,
  type RoleRef,
} from '../src/services/conflict-policy.js';

const stored: RoleRef[] = [{ id: 'a' }, { id: 'b' }];
const current: RoleRef[] = [{ id: 'b' }, { id: 'c' }];
const protectedRoles = new Set(['bot', 'boost']);

describe('the three strategies are three behaviours', () => {
  test('merge adds what is missing and removes nothing', () => {
    expect(planRestoration(stored, current, protectedRoles, 'merge')).toEqual({
      add: ['a'],
      remove: [],
      skippedReason: null,
    });
  });

  test('replace adds what is missing and removes what is neither stored nor protected', () => {
    expect(planRestoration(stored, current, protectedRoles, 'replace')).toEqual({
      add: ['a'],
      remove: ['c'],
      skippedReason: null,
    });
  });

  test('skip does nothing when the member already holds a role', () => {
    const plan = planRestoration(stored, current, protectedRoles, 'skip');
    expect(plan.add).toEqual([]);
    expect(plan.skippedReason).toContain('already holds');
  });

  test('skip still restores when the member holds nothing', () => {
    expect(planRestoration(stored, [], protectedRoles, 'skip').add).toEqual(['a', 'b']);
  });
});

describe('the protected set is mandatory in effect', () => {
  test('replace never strips a protected role', () => {
    expect(
      planRestoration([], [{ id: 'boost' }, { id: 'c' }], protectedRoles, 'replace').remove,
    ).toEqual(['c']);
  });

  test('a member already holding exactly their stored set needs no change', () => {
    expect(planRestoration([{ id: 'b' }], [{ id: 'b' }], protectedRoles, 'replace')).toEqual({
      add: [],
      remove: [],
      skippedReason: null,
    });
  });
});

describe('the retry ladder', () => {
  test('backs off and is bounded', () => {
    expect(attemptDelayMs(0, 3000)).toBe(3000);
    expect(attemptDelayMs(1, 3000)).toBeGreaterThan(attemptDelayMs(0, 3000));
    expect(totalLadderMs(0, 3000)).toBe(0);
    expect(totalLadderMs(5, 3000)).toBeGreaterThan(0);
  });

  test('guards the strategy value', () => {
    expect(isStrategy('merge')).toBe(true);
    expect(isStrategy('nope')).toBe(false);
  });
});

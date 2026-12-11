import { describe, expect, test } from 'vitest';
import { rolesToStore, shouldStore, type RoleFacts } from '../src/services/stored-role-policy.js';

const role = (id: string, name: string, position: number): RoleFacts => ({
  id,
  name,
  managed: false,
  position,
});

describe('what is worth storing', () => {
  test('@everyone is not a role a member holds', () => {
    expect(shouldStore(role('e', '@everyone', 0), new Set(), 10)).toBe(false);
  });
  test('an ignored role is excluded', () => {
    expect(shouldStore(role('i', 'x', 1), new Set(['i']), 10)).toBe(false);
  });
  test('a role above the bot is refused at store time, not promised and lost at restore time', () => {
    expect(shouldStore(role('h', 'x', 10), new Set(), 10)).toBe(false);
  });
  test('an ordinary role is stored', () => {
    expect(shouldStore(role('n', 'x', 2), new Set(), 10)).toBe(true);
  });
  test('rolesToStore filters and sorts deterministically', () => {
    expect(
      rolesToStore(
        [role('b', 'B', 2), role('a', 'A', 1), role('e', '@everyone', 0), role('h', 'H', 10)],
        new Set(),
        10,
      ),
    ).toEqual(['a', 'b']);
  });
});

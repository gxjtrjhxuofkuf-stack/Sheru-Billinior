import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCountryCode, validatePlayerName } from './profile';
import { createInitialGameState, normalizeLoadedState } from './migration';

test('validatePlayerName rejects empty and 1-char names and caps at 14 chars', () => {
  assert.equal(validatePlayerName('').valid, false);
  assert.equal(validatePlayerName('   ').valid, false);
  assert.equal(validatePlayerName('A').valid, false);

  const ok = validatePlayerName('  Priya   Sharma  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.cleanName, 'Priya Sharma');
  assert.equal(ok.error, null);

  const longName = validatePlayerName('SuperBillionaireKing');
  assert.equal(longName.valid, true);
  assert.equal(longName.cleanName.length, 14);
});

test('normalizeCountryCode ensures valid 2-letter code with IN fallback', () => {
  assert.equal(normalizeCountryCode('in'), 'IN');
  assert.equal(normalizeCountryCode(' ae '), 'AE');
  assert.equal(normalizeCountryCode('1'), 'IN');
  assert.equal(normalizeCountryCode(''), 'IN');
});

test('new game starts with profileCompleted false and existing custom name upgrades to true', () => {
  const fresh = createInitialGameState(1000);
  assert.equal(fresh.settings.profileCompleted, false);

  const loadedCustom = normalizeLoadedState(
    {
      settings: {
        soundOn: true,
        musicOn: true,
        timeOfDay: 'auto',
        playerName: 'Rohan',
        countryCode: 'IN',
        showTutorial: false,
        profileCompleted: false,
      },
    },
    1000
  );
  assert.equal(loadedCustom.settings.profileCompleted, false);

  const legacyWithoutFlag = normalizeLoadedState(
    {
      settings: {
        soundOn: true,
        musicOn: true,
        timeOfDay: 'auto',
        playerName: 'Rohan',
        countryCode: 'IN',
        showTutorial: false,
      } as unknown as typeof fresh.settings,
    },
    1000
  );
  assert.equal(legacyWithoutFlag.settings.profileCompleted, true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMissedCallHomeownerSms,
  buildOwnerDispatchAlert,
  buildTriagePrefill,
  clampSliderPercent,
  formatPhoneDisplay,
  formatTicketNumber,
  hasValidationErrors,
  resolveTabForTier,
  validateQuoteForm,
} from './dispatchLogic';
import type { QuoteFormState } from '../types';

const VALID_FORM: QuoteFormState = {
  category: 'emergency-repair',
  systemType: 'Forced-Air Gas Furnace + Central A/C',
  urgency: 'emergency-today',
  fullName: 'Elena Vance',
  phone: '541-555-0192',
  email: 'elena@example.com',
  zipCode: '97504',
  notes: 'Furnace blowing cold air.',
  smsOptIn: true,
};

test('validateQuoteForm accepts a complete valid quote submission', () => {
  const errors = validateQuoteForm(VALID_FORM);
  assert.equal(hasValidationErrors(errors), false);
});

test('validateQuoteForm rejects empty or malformed inputs without silent fallbacks', () => {
  const errors = validateQuoteForm({
    ...VALID_FORM,
    fullName: ' ',
    phone: '541-55',
    email: 'not-an-email',
    zipCode: '975',
    systemType: '',
  });
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.fullName);
  assert.ok(errors.phone);
  assert.ok(errors.email);
  assert.ok(errors.zipCode);
  assert.ok(errors.systemType);
});

test('formatPhoneDisplay formats 10-digit and 11-digit phone strings cleanly', () => {
  assert.equal(formatPhoneDisplay('5415550148'), '(541) 555-0148');
  assert.equal(formatPhoneDisplay('1-541-555-0192'), '(541) 555-0192');
  assert.equal(formatPhoneDisplay(''), '(541) 555-0192');
});

test('formatTicketNumber maps category prefixes deterministically', () => {
  assert.equal(formatTicketNumber('emergency-repair', 42), 'CTH-EMG-1042');
  assert.equal(formatTicketNumber('system-replacement', 555), 'CTH-EST-1555');
  assert.equal(formatTicketNumber('chimney-service', 1200), 'CTH-CHM-2200');
});

test('buildTriagePrefill maps each symptom to its expected category and urgency', () => {
  const furnace = buildTriagePrefill('furnace-cold-air');
  assert.equal(furnace.category, 'emergency-repair');
  assert.equal(furnace.urgency, 'emergency-today');

  const chimney = buildTriagePrefill('chimney-sweep');
  assert.equal(chimney.category, 'chimney-service');
  assert.equal(chimney.urgency, 'within-48h');

  const upgrade = buildTriagePrefill('efficiency-upgrade');
  assert.equal(upgrade.category, 'system-replacement');
  assert.equal(upgrade.urgency, 'planning-upgrade');
});

test('clampSliderPercent clamps out-of-range and NaN values safely', () => {
  assert.equal(clampSliderPercent(-15), 4);
  assert.equal(clampSliderPercent(120), 96);
  assert.equal(clampSliderPercent(52.4), 52);
  assert.equal(clampSliderPercent(Number.NaN), 50);
});

test('resolveTabForTier redirects Mechanical Gallery to Home when switching to Tier 1', () => {
  assert.equal(resolveTabForTier('gallery', 'tier1'), 'home');
  assert.equal(resolveTabForTier('hvac', 'tier1'), 'hvac');
  assert.equal(resolveTabForTier('gallery', 'tier2'), 'gallery');
});

test('missed-call SMS builders personalize homeowner message and owner alert payload', () => {
  const sms = buildMissedCallHomeownerSms('Marcus');
  assert.match(sms, /Hi Marcus, sorry we missed your call at Cascade Thermal/);
  assert.match(sms, /Reply YES and your zip code/);

  const alert = buildOwnerDispatchAlert({
    prospectName: 'Marcus',
    phoneDisplay: '(541) 555-0192',
    replyText: 'YES 97504 — No heat',
    isUrgent: true,
  });
  assert.equal(alert.payload.priority, 'URGENT_NO_HEAT');
  assert.match(alert.summary, /Marcus/);
  assert.match(alert.summary, /97504/);
});

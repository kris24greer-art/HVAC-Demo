import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIAGNOSTIC_SCENARIOS,
  HVAC_TEARDOWN_PARTS,
  clampExplodeAmount,
  computePartTeardownPosition,
  getNextRebuildStep,
  getPartById,
} from './hvacTeardownData';

test('clampExplodeAmount clamps out-of-range and NaN values to [0, 1]', () => {
  assert.equal(clampExplodeAmount(-0.4), 0);
  assert.equal(clampExplodeAmount(1.8), 1);
  assert.equal(clampExplodeAmount(0.5), 0.5);
  assert.equal(clampExplodeAmount(Number.NaN), 0);
});

test('computePartTeardownPosition stays flush at 0 and reaches full explode offset at 1', () => {
  const burner = getPartById('burner');
  assert.deepEqual(computePartTeardownPosition(burner, 0), burner.assembledPos);

  const exploded = computePartTeardownPosition(burner, 1);
  assert.ok(Math.abs(exploded[0] - (burner.assembledPos[0] + burner.explodeOffset[0])) < 1e-6);
  assert.ok(Math.abs(exploded[1] - (burner.assembledPos[1] + burner.explodeOffset[1])) < 1e-6);
  assert.ok(Math.abs(exploded[2] - (burner.assembledPos[2] + burner.explodeOffset[2])) < 1e-6);
});

test('staged tear-down moves outer doors before deep internal core parts', () => {
  const cabinet = getPartById('cabinet');
  const drain = getPartById('drain');

  const cabEarly = computePartTeardownPosition(cabinet, 0.25);
  const drainEarly = computePartTeardownPosition(drain, 0.25);

  const cabDelta = Math.abs(cabEarly[2] - cabinet.assembledPos[2]);
  const drainDelta = Math.abs(drainEarly[0] - drain.assembledPos[0]);
  assert.ok(cabDelta > 0.3, 'Outer doors should start peeling away immediately');
  assert.equal(drainDelta, 0, 'Final step part should remain seated early in tear-down');
});

test('getNextRebuildStep advances teardown and rebuild in 25% increments', () => {
  assert.equal(getNextRebuildStep(0, 'teardown'), 0.25);
  assert.equal(getNextRebuildStep(0.25, 'teardown'), 0.5);
  assert.equal(getNextRebuildStep(1, 'teardown'), 1);
  assert.equal(getNextRebuildStep(1, 'rebuild'), 0.75);
  assert.equal(getNextRebuildStep(0, 'rebuild'), 0);
});

test('all diagnostic scenarios reference valid 3D mechanical parts', () => {
  const ids = new Set(HVAC_TEARDOWN_PARTS.map((p) => p.id));
  for (const scenario of DIAGNOSTIC_SCENARIOS) {
    assert.ok(ids.has(scenario.targetPartId), `Scenario ${scenario.id} points to valid part`);
    assert.ok(scenario.recommendedExplode > 0 && scenario.recommendedExplode <= 1);
  }
});

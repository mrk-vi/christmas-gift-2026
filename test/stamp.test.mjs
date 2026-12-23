import test from 'node:test';
import assert from 'node:assert/strict';
import { isCurrent } from '../scripts/stamp.mjs';
test('file versions are up to date (otherwise run: node scripts/stamp.mjs)', () => assert.ok(isCurrent()));

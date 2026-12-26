/**
 * Node tests for the pure logic in src/lib/imageFixer.js.
 *
 * The browser encoder (canvas -> JPEG) is replaced with a fake whose
 * output size follows the same shape as real JPEG: size grows with
 * pixel count and with quality, and a plain white signature compresses
 * to almost nothing. That lets us verify the decisions that matter —
 * quality binary search, minimum-KB scale-up, maximum-KB scale-down —
 * without a browser.
 *
 * Run: npm test
 */
import assert from 'node:assert/strict';
import {
  centreCropRect,
  encodeNearTarget,
  fixWithEncoder,
  nextCanvasSize,
  targetBytesFor,
  validateSourceSize,
  validateUploadFile,
} from '../src/lib/imageFixer.js';
import { PRESETS, resolveSpec, validateSpec } from '../src/lib/presets.js';

let passed = 0;
function check(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed += 1;
      console.log(`ok - ${name}`);
    });
}

/**
 * Fake JPEG encoder. `detail` models how much ink/photo detail the
 * image has: 1.0 = busy photograph, 0.02 = clean signature on white.
 * Size ≈ pixels × detail × (0.02 + 0.55 × quality²) bytes, with a small
 * fixed header, roughly matching real canvas JPEG behaviour.
 */
function fakeEncoder(detail) {
  return (width, height, quality) => {
    const size = Math.round(600 + width * height * detail * (0.02 + 0.55 * quality * quality));
    return Promise.resolve({ size });
  };
}

await check('centreCropRect trims sides of a wide source', () => {
  const rect = centreCropRect(2000, 1000, 413, 531);
  assert.equal(rect.sh, 1000);
  assert.ok(Math.abs(rect.sw / rect.sh - 413 / 531) < 1e-9);
  assert.ok(Math.abs(rect.sx - (2000 - rect.sw) / 2) < 1e-9);
  assert.equal(rect.sy, 0);
});

await check('centreCropRect trims top/bottom of a tall source', () => {
  const rect = centreCropRect(800, 2000, 709, 236);
  assert.equal(rect.sw, 800);
  assert.ok(Math.abs(rect.sw / rect.sh - 709 / 236) < 1e-9);
  assert.equal(rect.sx, 0);
});

await check('targetBytesFor aims at the middle of the window', () => {
  assert.equal(targetBytesFor({ minKb: 10, maxKb: 20 }), 15 * 1024);
  assert.equal(targetBytesFor({ minKb: 30, maxKb: 49 }), Math.round(39.5 * 1024));
});

await check('encodeNearTarget binary-searches quality to the target', async () => {
  const encode = (quality) => fakeEncoder(1)(413, 531, quality);
  const blob = await encodeNearTarget(encode, 35 * 1024);
  assert.ok(Math.abs(blob.size - 35 * 1024) < 1024, `got ${blob.size}`);
});

await check('nextCanvasSize grows below minimum, shrinks above maximum', () => {
  const spec = { minKb: 30, maxKb: 49 };
  const grown = nextCanvasSize(700, 400, 5 * 1024, spec, 1);
  assert.ok(grown.width > 700 && grown.height > 400, 'should grow below minimum');
  assert.ok(Math.abs(grown.width / grown.height - 700 / 400) < 0.01, 'shape preserved');
  const shrunk = nextCanvasSize(700, 400, 90 * 1024, spec, 1);
  assert.ok(shrunk.width < 700 && shrunk.height < 400, 'should shrink above maximum');
  assert.equal(nextCanvasSize(700, 400, 40 * 1024, spec, 1), null); // inside window
  assert.equal(nextCanvasSize(700, 400, 5 * 1024, spec, 8), null); // attempts exhausted
});

await check('SSC signature (10-20 KB) lands in range for a clean signature', async () => {
  const spec = resolveSpec('ssc', 'signature');
  const result = await fixWithEncoder(fakeEncoder(0.05), spec);
  assert.ok(result.inRange, `size ${result.blob.size} not in 10-20 KB`);
});

await check('RRB signature minimum 30 KB is reached by scaling up', async () => {
  const spec = resolveSpec('rrb', 'signature');
  const result = await fixWithEncoder(fakeEncoder(0.02), spec);
  assert.ok(result.inRange, `size ${result.blob.size} not in 30-49 KB`);
  assert.ok(result.width > spec.width, 'canvas should have grown past the preset width');
});

await check('IBPS photo (20-50 KB) lands in range for a busy photograph', async () => {
  const spec = resolveSpec('ibps', 'photo');
  const result = await fixWithEncoder(fakeEncoder(1), spec);
  assert.ok(result.inRange, `size ${result.blob.size} not in 20-50 KB`);
});

await check('UPSC photo (20-200 KB) keeps preset dimensions', async () => {
  const spec = resolveSpec('upsc', 'photo');
  const result = await fixWithEncoder(fakeEncoder(0.8), spec);
  assert.ok(result.inRange);
  assert.equal(result.width, 413);
  assert.equal(result.height, 531);
  assert.equal(spec.fileName, 'photo.jpg');
});

await check('every preset resolves and validates', () => {
  for (const [examKey, exam] of Object.entries(PRESETS)) {
    for (const docKey of Object.keys(exam.docs)) {
      const spec = resolveSpec(examKey, docKey);
      assert.equal(validateSpec(spec), null, `${examKey}/${docKey}`);
    }
  }
  assert.equal(resolveSpec('rrb', 'photo'), null); // RRB asks only for signature
  assert.ok(validateSpec(null));
  assert.ok(validateSpec({ minKb: 50, maxKb: 10, width: 413, height: 531 }));
});

await check('upload validation rejects wrong type and oversize files', () => {
  assert.ok(validateUploadFile({ type: 'application/pdf', size: 1000 }));
  assert.ok(validateUploadFile({ type: 'image/jpeg', size: 26 * 1024 * 1024 }));
  assert.equal(validateUploadFile({ type: 'image/png', size: 1000 }), null);
  assert.ok(validateSourceSize(30, 30));
  assert.equal(validateSourceSize(800, 1000), null);
});

console.log(`\n${passed} tests passed.`);

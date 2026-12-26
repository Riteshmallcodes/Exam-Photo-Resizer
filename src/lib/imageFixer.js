/**
 * Core image-fixing logic — pure functions, no React, no DOM state.
 *
 * The pipeline, in order:
 *   1. Centre-crop the source to the target aspect ratio, so faces are
 *      never stretched and signatures are never squashed.
 *   2. Draw at the target pixel size on a white background (JPEG has no
 *      transparency, and exam portals expect a white background).
 *   3. Binary-search JPEG quality so the file lands near the middle of
 *      the allowed KB window — safely away from both limits.
 *   4. If even the best quality is below the minimum KB (common for a
 *      clean signature on white paper), enlarge the canvas step by step
 *      keeping the same shape until the file reaches the window. If the
 *      lowest quality is still above the maximum, shrink instead.
 *
 * The sizing decisions (crop rectangle, target bytes, canvas scaling,
 * quality search) are separated from the actual canvas work so they can
 * be unit-tested in Node with a fake encoder — see test/imageFixer.test.mjs.
 */

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MIN_SOURCE_PIXELS = 40;

const QUALITY_LOW = 0.05;
const QUALITY_HIGH = 0.98;
const QUALITY_STEPS = 9;
const MAX_ATTEMPTS = 8;
const MIN_CANVAS_WIDTH = 60;
const MIN_CANVAS_HEIGHT = 40;
const MAX_CANVAS_SIDE = 3000;

/** Human-readable file size, e.g. 15360 -> "15.0 KB". */
export function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

/**
 * Validate an uploaded file before we try to decode it.
 * Returns an error message, or null when the file is acceptable.
 */
export function validateUploadFile(file) {
  if (!file) return 'Please choose an image file.';
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return 'This file type is not supported. Please upload a JPG, PNG or WebP image.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'The file is larger than 25 MB. Please upload a smaller image.';
  }
  return null;
}

/** Validate the decoded image dimensions. Returns error or null. */
export function validateSourceSize(width, height) {
  if (width < MIN_SOURCE_PIXELS || height < MIN_SOURCE_PIXELS) {
    return (
      `This image is too small (${width} × ${height} pixels). ` +
      'Please upload a clearer, larger image so the result stays readable.'
    );
  }
  return null;
}

/**
 * The centre-crop rectangle that fits the source into the target shape.
 * Pure arithmetic — the heart of "no stretched faces".
 */
export function centreCropRect(sourceWidth, sourceHeight, targetWidth, targetHeight) {
  const targetRatio = targetWidth / targetHeight;
  const sourceRatio = sourceWidth / sourceHeight;
  if (sourceRatio > targetRatio) {
    // Source too wide: trim the sides.
    const sw = sourceHeight * targetRatio;
    return { sx: (sourceWidth - sw) / 2, sy: 0, sw, sh: sourceHeight };
  }
  // Source too tall: trim top and bottom.
  const sh = sourceWidth / targetRatio;
  return { sx: 0, sy: (sourceHeight - sh) / 2, sw: sourceWidth, sh };
}

/** Aim for the middle of the allowed window, away from both limits. */
export function targetBytesFor(spec) {
  return Math.round(((spec.minKb + spec.maxKb) / 2) * 1024);
}

/**
 * Decide the next canvas size when an encode lands outside the window.
 * Returns { width, height } to retry with, or null when we should stop
 * (already inside the window, out of attempts, or size limits reached).
 */
export function nextCanvasSize(width, height, blobSize, spec, attempts) {
  const minBytes = spec.minKb * 1024;
  const maxBytes = spec.maxKb * 1024;
  const tooSmall = blobSize < minBytes;
  const tooBig = blobSize > maxBytes;
  if ((!tooSmall && !tooBig) || attempts >= MAX_ATTEMPTS) return null;

  // JPEG size grows roughly with pixel count, so scale each side by the
  // square root of the size ratio we need. Clamp the step so one noisy
  // encode cannot throw the canvas to an extreme size.
  const ratio = Math.sqrt(targetBytesFor(spec) / blobSize);
  const factor = tooSmall
    ? Math.min(Math.max(ratio, 1.15), 2.2)
    : Math.max(Math.min(ratio, 0.9), 0.45);
  const nextWidth = Math.round(width * factor);
  const nextHeight = Math.round(height * factor);
  if (
    nextWidth < MIN_CANVAS_WIDTH ||
    nextHeight < MIN_CANVAS_HEIGHT ||
    nextWidth > MAX_CANVAS_SIDE ||
    nextHeight > MAX_CANVAS_SIDE
  ) {
    return null;
  }
  return { width: nextWidth, height: nextHeight };
}

/**
 * Binary-search JPEG quality so the encoded size is closest to the
 * target. `encode(quality)` must return a Promise of an object with a
 * numeric `size` (a Blob in the browser, a stub in tests).
 */
export async function encodeNearTarget(encode, targetBytes) {
  let low = QUALITY_LOW;
  let high = QUALITY_HIGH;
  let best = null;

  for (let i = 0; i < QUALITY_STEPS; i += 1) {
    const quality = (low + high) / 2;
    // Sequential on purpose: each step narrows the search window.
    // eslint-disable-next-line no-await-in-loop
    const blob = await encode(quality);
    if (!blob) continue;
    if (!best || Math.abs(blob.size - targetBytes) < Math.abs(best.size - targetBytes)) {
      best = blob;
    }
    if (blob.size > targetBytes) high = quality;
    else low = quality;
  }
  return best;
}

/**
 * Full fix loop with an injectable encoder, so the retry/scale logic is
 * testable without a browser.
 *
 * `encodeAt(width, height, quality)` -> Promise<Blob-like with .size>
 * Resolves to { blob, width, height, inRange }.
 */
export async function fixWithEncoder(encodeAt, spec) {
  const targetBytes = targetBytesFor(spec);
  let width = spec.width;
  let height = spec.height;
  let attempts = 0;

  for (;;) {
    attempts += 1;
    const currentWidth = width;
    const currentHeight = height;
    // eslint-disable-next-line no-await-in-loop
    const blob = await encodeNearTarget(
      (quality) => encodeAt(currentWidth, currentHeight, quality),
      targetBytes,
    );
    if (!blob) throw new Error('encoding failed');

    const next = nextCanvasSize(width, height, blob.size, spec, attempts);
    if (!next) {
      return {
        blob,
        width,
        height,
        inRange: blob.size >= spec.minKb * 1024 && blob.size <= spec.maxKb * 1024,
      };
    }
    width = next.width;
    height = next.height;
  }
}

/* ------------------------------------------------------------------ */
/* Browser side: canvas drawing and JPEG encoding.                     */
/* Kept thin — all decisions live in the pure functions above.         */
/* ------------------------------------------------------------------ */

function drawCropped(img, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const { sx, sy, sw, sh } = centreCropRect(
    img.naturalWidth, img.naturalHeight, width, height,
  );
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
  return canvas;
}

function canvasToBlob(canvas, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
  });
}

/**
 * Fix a loaded HTMLImageElement to the given spec.
 * Resolves to { blob, width, height, inRange }.
 */
export function fixImage(img, spec) {
  return fixWithEncoder((width, height, quality) => {
    const canvas = drawCropped(img, width, height);
    return canvasToBlob(canvas, quality);
  }, spec);
}

/**
 * Message to show after a fix attempt, based on where the size landed.
 * Returns { type: 'success' | 'error', text }.
 */
export function resultMessage(result, spec) {
  const size = formatKb(result.blob.size);
  if (result.inRange) {
    return {
      type: 'success',
      text:
        `Done. Your file is ${size}, inside the required ` +
        `${spec.minKb}–${spec.maxKb} KB range. Download it and upload it to the exam portal.`,
    };
  }
  if (result.blob.size < spec.minKb * 1024) {
    return {
      type: 'error',
      text:
        `The image is very plain, so the file (${size}) is still below the ` +
        `${spec.minKb} KB minimum. Please upload a sharper, larger scan or photo and try again.`,
    };
  }
  return {
    type: 'error',
    text:
      `The file (${size}) is still above the ${spec.maxKb} KB maximum. ` +
      'Please try a simpler image with a plain background.',
  };
}

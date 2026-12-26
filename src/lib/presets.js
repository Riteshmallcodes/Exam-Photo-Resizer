/**
 * Exam preset data.
 *
 * Every figure below is taken from the official notification of the
 * respective board (latest cycle available in December 2026).
 *
 * - minKb / maxKb : file-size window the portal accepts
 * - width / height: output pixels. Where the notice fixes pixels we
 *   use them; where it only says "preferred" we output a multiple of
 *   the same shape so a clean signature can still reach the minimum
 *   KB. Where no pixels are given we use the standard frame
 *   (3.5 × 4.5 cm photo / 3.5 × 1.5 cm signature at 300 DPI).
 * - fileName      : exact name the portal expects, if any
 * - note          : shown to the candidate next to the requirement
 * - source        : notification the figures were taken from
 */

export const DOC_TYPES = [
  { key: 'photo', label: 'Photograph' },
  { key: 'signature', label: 'Signature' },
  { key: 'thumb', label: 'Thumb Impression' },
  { key: 'declaration', label: 'Declaration' },
];

export const DOC_LABELS = {
  photo: 'Photograph',
  signature: 'Signature',
  thumb: 'Thumb Impression',
  declaration: 'Handwritten Declaration',
};

export const PRESETS = {
  ssc: {
    label: 'SSC (CGL / CHSL / GD / MTS)',
    docs: {
      photo: {
        minKb: 20, maxKb: 50, width: 413, height: 531,
        note: 'SSC captures your photo live in the form. Use this only if your form asks you to upload a photo (3.5 × 4.5 cm).',
        source: 'SSC CGL 2026 notice — live photo, para 9.4',
      },
      signature: {
        minKb: 10, maxKb: 20, width: 709, height: 236,
        note: 'Signature about 6.0 × 2.0 cm, JPG, 10–20 KB. This is the only file you prepare for SSC.',
        source: 'SSC CGL 2026 notice, para 9.6',
      },
    },
  },
  rrb: {
    label: 'RRB Railways (NTPC / Group D / ALP)',
    docs: {
      signature: {
        minKb: 30, maxKb: 49, width: 700, height: 400,
        note: 'Signature JPG, 30–49 KB, minimum 140 × 60 px, black ink, running hand. Photo is captured live in the form.',
        source: 'RRB CEN 06/2026 & 01/2026, para 14.5',
      },
    },
  },
  ibps: {
    label: 'IBPS (PO / Clerk)',
    docs: {
      photo: {
        minKb: 20, maxKb: 50, width: 200, height: 230,
        source: 'IBPS PO/MT-XVI notification, Annexure III',
      },
      signature: {
        minKb: 10, maxKb: 20, width: 420, height: 180,
        note: 'Notice prefers 140 × 60 px. Output keeps the same shape at 3× so the file can reach the 10 KB minimum.',
        source: 'IBPS PO/MT-XVI notification, Annexure III',
      },
      thumb: {
        minKb: 20, maxKb: 50, width: 240, height: 240,
        source: 'IBPS PO/MT-XVI notification, Annexure III',
      },
      declaration: {
        minKb: 50, maxKb: 100, width: 800, height: 400,
        source: 'IBPS PO/MT-XVI notification, Annexure III',
      },
    },
  },
  sbi: {
    label: 'SBI (PO / Clerk)',
    docs: {
      photo: {
        minKb: 20, maxKb: 50, width: 200, height: 230,
        source: 'SBI PO advertisement CRPD/PO/2026-27/09',
      },
      signature: {
        minKb: 10, maxKb: 20, width: 420, height: 180,
        note: 'Notice prefers 140 × 60 px. Output keeps the same shape at 3× so the file can reach the 10 KB minimum.',
        source: 'SBI PO advertisement CRPD/PO/2026-27/09',
      },
      thumb: {
        minKb: 20, maxKb: 50, width: 240, height: 240,
        source: 'SBI PO advertisement CRPD/PO/2026-27/09',
      },
      declaration: {
        minKb: 50, maxKb: 100, width: 800, height: 400,
        source: 'SBI PO advertisement CRPD/PO/2026-27/09',
      },
    },
  },
  neet: {
    label: 'NEET (UG) — NTA',
    docs: {
      photo: {
        minKb: 10, maxKb: 200, width: 413, height: 531,
        source: 'NEET (UG) 2026 Information Bulletin',
      },
      signature: {
        minKb: 10, maxKb: 100, width: 600, height: 200,
        source: 'NEET (UG) 2026 Information Bulletin',
      },
      thumb: {
        minKb: 50, maxKb: 200, width: 1200, height: 800,
        note: 'Left and right hand fingers and thumb impressions on one sheet. The bulletin mentions two ranges; 50–200 KB satisfies both.',
        source: 'NEET (UG) 2026 Information Bulletin',
      },
    },
  },
  jee: {
    label: 'JEE (Main) — NTA',
    docs: {
      photo: {
        minKb: 10, maxKb: 200, width: 413, height: 531,
        source: 'JEE (Main) 2027 Information Bulletin',
      },
      signature: {
        minKb: 10, maxKb: 100, width: 413, height: 177,
        source: 'JEE (Main) 2027 Information Bulletin',
      },
    },
  },
  cuet: {
    label: 'CUET (UG / PG) — NTA',
    docs: {
      photo: {
        minKb: 10, maxKb: 200, width: 413, height: 531,
        source: 'CUET (UG) 2026 / CUET (PG) 2027 Information Bulletin',
      },
      signature: {
        minKb: 10, maxKb: 50, width: 600, height: 200,
        source: 'CUET (UG) 2026 / CUET (PG) 2027 Information Bulletin',
      },
    },
  },
  upsc: {
    label: 'UPSC (CSE / NDA / CDS)',
    docs: {
      photo: {
        minKb: 20, maxKb: 200, width: 413, height: 531, fileName: 'photo.jpg',
        note: 'Face must cover at least 75% of the photo, plain white background. File name must be photo.jpg.',
        source: 'UPSC CSE 2026 notice & upload instructions',
      },
      signature: {
        minKb: 20, maxKb: 100, width: 400, height: 500, fileName: 'signature.jpg',
        note: 'Sign three times, one below the other, in one image. File name must be signature.jpg.',
        source: 'UPSC CSE 2026 notice, Note 3',
      },
    },
  },
  custom: {
    label: 'Custom size (any other form)',
    docs: {},
  },
};

export const EXAM_KEYS = Object.keys(PRESETS);

/** Document types the given exam actually asks for (all, for custom). */
export function availableDocTypes(examKey) {
  if (examKey === 'custom') return DOC_TYPES.map((d) => d.key);
  return DOC_TYPES.map((d) => d.key).filter((key) => Boolean(PRESETS[examKey].docs[key]));
}

/**
 * Resolve the active specification for an exam + document pair.
 * For "custom", the values come from the form fields the user filled.
 * Returns null when the exam does not ask for that document.
 */
export function resolveSpec(examKey, docType, customValues) {
  if (examKey === 'custom') {
    return {
      minKb: customValues.minKb,
      maxKb: customValues.maxKb,
      width: customValues.width,
      height: customValues.height,
      fileName: `${docType}-custom.jpg`,
    };
  }
  const preset = PRESETS[examKey].docs[docType];
  if (!preset) return null;
  return {
    minKb: preset.minKb,
    maxKb: preset.maxKb,
    width: preset.width,
    height: preset.height,
    fileName: preset.fileName || `${docType}-${examKey}.jpg`,
    note: preset.note,
    source: preset.source,
  };
}

/** Returns an error message string, or null when the spec is usable. */
export function validateSpec(spec) {
  if (!spec) {
    return 'This document is not required for the selected examination. Please choose another document type.';
  }
  if (!(spec.minKb >= 1) || !(spec.maxKb > spec.minKb)) {
    return 'Please enter a valid size range — maximum KB must be greater than minimum KB.';
  }
  if (!(spec.width >= 20) || !(spec.height >= 20)) {
    return 'Please enter valid dimensions (at least 20 × 20 pixels).';
  }
  if (spec.width > 4000 || spec.height > 4000) {
    return 'Dimensions are too large. Please keep width and height within 4000 pixels.';
  }
  return null;
}

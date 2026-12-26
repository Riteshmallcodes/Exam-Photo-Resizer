import { DOC_TYPES, EXAM_KEYS, PRESETS } from '../lib/presets.js';

const CUSTOM_FIELDS = [
  { key: 'minKb', label: 'Minimum size (KB)', min: 1, max: 5000 },
  { key: 'maxKb', label: 'Maximum size (KB)', min: 2, max: 5000 },
  { key: 'width', label: 'Width (pixels)', min: 20, max: 4000 },
  { key: 'height', label: 'Height (pixels)', min: 20, max: 4000 },
];

/**
 * Examination dropdown + document-type radio group + custom size fields.
 * Document types the selected exam does not ask for are shown disabled,
 * exactly like a greyed-out field on an application form.
 */
export default function PresetSelector({
  examKey,
  docType,
  availableDocs,
  customValues,
  spec,
  onExamChange,
  onDocTypeChange,
  onCustomChange,
}) {
  return (
    <>
      <div className="grid-2">
        <div>
          <label className="field-label" htmlFor="examSelect">
            Select Examination
          </label>
          <select
            id="examSelect"
            value={examKey}
            onChange={(event) => onExamChange(event.target.value)}
          >
            {EXAM_KEYS.map((key) => (
              <option key={key} value={key}>
                {PRESETS[key].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="field-label" id="docTypeLabel">
            Document Type
          </span>
          <div className="radio-row" role="radiogroup" aria-labelledby="docTypeLabel">
            {DOC_TYPES.map(({ key, label }) => {
              const available = availableDocs.includes(key);
              const checked = docType === key;
              const classes = [
                'radio-option',
                checked ? 'checked' : '',
                available ? '' : 'disabled',
              ].join(' ').trim();
              return (
                <label key={key} className={classes}>
                  <input
                    type="radio"
                    name="docType"
                    value={key}
                    checked={checked}
                    disabled={!available}
                    onChange={() => onDocTypeChange(key)}
                  />
                  {label}
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {examKey === 'custom' && (
        <div className="grid-4">
          {CUSTOM_FIELDS.map(({ key, label, min, max }) => (
            <div key={key}>
              <label className="field-label" htmlFor={`custom-${key}`}>
                {label}
              </label>
              <input
                id={`custom-${key}`}
                type="number"
                min={min}
                max={max}
                value={customValues[key]}
                onChange={(event) => onCustomChange(key, event.target.value)}
              />
            </div>
          ))}
        </div>
      )}

      <p className="spec-note">
        {examKey === 'custom' ? (
          'Enter the size printed in your form notice. The tool will aim for the middle of your range.'
        ) : spec ? (
          <>
            <strong>Required:</strong> JPG, {spec.minKb}–{spec.maxKb} KB,{' '}
            {spec.width} × {spec.height} pixels.{' '}
            <strong>Source:</strong> {spec.source}.
            {spec.note ? ` ${spec.note}` : ''}
          </>
        ) : null}
      </p>
    </>
  );
}

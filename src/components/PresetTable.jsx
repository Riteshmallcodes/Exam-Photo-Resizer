import Panel from './Panel.jsx';
import { DOC_LABELS, EXAM_KEYS, PRESETS } from '../lib/presets.js';

/** Reference table of every preset, like the annexure in a notification. */
export default function PresetTable() {
  const rows = EXAM_KEYS.filter((key) => key !== 'custom').flatMap((examKey) =>
    Object.entries(PRESETS[examKey].docs).map(([docKey, doc]) => ({
      id: `${examKey}-${docKey}`,
      exam: PRESETS[examKey].label,
      document: DOC_LABELS[docKey],
      size: `${doc.minKb}–${doc.maxKb} KB`,
      dimensions: `${doc.width} × ${doc.height} px`,
      source: doc.source,
    })),
  );

  return (
    <Panel title="Exam-wise size requirements">
      <div className="table-scroll">
        <table className="presets">
          <thead>
            <tr>
              <th>Examination</th>
              <th>Document</th>
              <th>File size</th>
              <th>Dimensions</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.exam}</td>
                <td>{row.document}</td>
                <td>{row.size}</td>
                <td>{row.dimensions}</td>
                <td>{row.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="spec-note">
        Sizes are taken from the latest official notifications available at
        the time of writing (December 2026).{' '}
        <span className="imp">Rules change with every notification</span> —
        always match the size printed in your own exam notice before you
        submit the form. Where a notice gives no pixel size, this tool uses
        the standard passport/signature frame (3.5 × 4.5 cm / 3.5 × 1.5 cm
        at 300 DPI).
      </p>
    </Panel>
  );
}

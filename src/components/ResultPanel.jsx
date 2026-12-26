import { formatKb } from '../lib/imageFixer.js';

function MetaTable({ rows }) {
  return (
    <table className="meta">
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th>{label}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Side-by-side preview: the candidate's upload on the left, the fixed
 * file on the right. Before the first fix, the right box shows dashes
 * so the candidate knows what will appear there.
 */
export default function ResultPanel({ upload, result, spec }) {
  if (!upload) return null;

  return (
    <div className="preview-grid">
      <div className="preview-box">
        <h3>Your uploaded image</h3>
        <img src={upload.url} alt="Uploaded image preview" />
        <MetaTable
          rows={[
            ['File name', upload.file.name],
            ['File size', formatKb(upload.file.size)],
            ['Dimensions', `${upload.width} × ${upload.height} px`],
          ]}
        />
      </div>

      <div className={`preview-box${result ? ' has-result' : ''}`}>
        <h3>Fixed image (ready to upload)</h3>
        {result ? (
          <img src={result.url} alt="Resized image preview" />
        ) : (
          <div className="preview-placeholder">
            Click <strong>Fix Size</strong> to prepare your file.
          </div>
        )}
        <MetaTable
          rows={[
            ['File name', result ? spec.fileName : '—'],
            ['File size', result ? formatKb(result.blob.size) : '—'],
            ['Dimensions', result ? `${result.width} × ${result.height} px` : '—'],
            ['Required range', result ? `${spec.minKb}–${spec.maxKb} KB` : '—'],
          ]}
        />
      </div>
    </div>
  );
}

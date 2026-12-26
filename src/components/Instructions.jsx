import Panel from './Panel.jsx';

export default function Instructions() {
  return (
    <Panel title="Important instructions">
      <ul className="instructions">
        <li>
          <span className="imp">Photograph:</span> Recent colour passport-size
          photo on a plain white background. Your face should cover about 80%
          of the frame, both ears visible, no cap, no mask, no dark glasses.
        </li>
        <li>
          <span className="imp">Live photo:</span> SSC and RRB now capture your
          photograph live inside the application form. For these exams you
          only prepare the signature file in advance. Do not point the camera
          at a printed photo — the application is rejected.
        </li>
        <li>
          <span className="imp">Signature:</span> Sign with a black ink pen on
          plain white paper, in your normal running handwriting.
          Capital-letter signatures are rejected by most boards. Photograph
          the paper flat, in daylight, without shadow.
        </li>
        <li>
          <span className="imp">UPSC signature:</span> Sign three times, one
          below the other, on one sheet and upload all three as a single image
          named <strong>signature.jpg</strong>. The photo file must be named{' '}
          <strong>photo.jpg</strong>.
        </li>
        <li>
          <span className="imp">Thumb impression &amp; declaration:</span> Left
          thumb impression in black or blue ink on white paper. The
          handwritten declaration must be in your own handwriting, in English,
          with black ink — not in capital letters.
        </li>
        <li>
          Keep the centre of your image as the subject. This tool crops from
          the centre to the required shape, so keep your face or signature in
          the middle of the frame.
        </li>
        <li>
          After downloading, open the file once and check that the face or
          signature is clearly visible before uploading it to the exam portal.
        </li>
      </ul>
    </Panel>
  );
}

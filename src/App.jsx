import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Panel from './components/Panel.jsx';
import HowToUse from './components/HowToUse.jsx';
import PresetSelector from './components/PresetSelector.jsx';
import UploadBox from './components/UploadBox.jsx';
import Message from './components/Message.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import PresetTable from './components/PresetTable.jsx';
import Instructions from './components/Instructions.jsx';
import {
  availableDocTypes,
  resolveSpec,
  validateSpec,
} from './lib/presets.js';
import {
  fixImage,
  resultMessage,
  validateSourceSize,
  validateUploadFile,
} from './lib/imageFixer.js';

const DEFAULT_CUSTOM = { minKb: 10, maxKb: 50, width: 413, height: 531 };

export default function App() {
  const [examKey, setExamKey] = useState('ssc');
  const [docType, setDocType] = useState('signature');
  const [customValues, setCustomValues] = useState(DEFAULT_CUSTOM);

  // upload: { file, url, img, width, height } once an image is decoded.
  const [upload, setUpload] = useState(null);
  // result: { blob, url, width, height, inRange } after a successful fix.
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState(null);
  const [fixing, setFixing] = useState(false);

  // Object URLs we created, revoked when replaced or on unmount so the
  // browser does not hold every preview in memory forever.
  const urlsRef = useRef({ upload: null, result: null });
  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      if (urls.upload) URL.revokeObjectURL(urls.upload);
      if (urls.result) URL.revokeObjectURL(urls.result);
    };
  }, []);

  const availableDocs = useMemo(() => availableDocTypes(examKey), [examKey]);

  const spec = useMemo(
    () =>
      resolveSpec(examKey, docType, {
        minKb: parseInt(customValues.minKb, 10),
        maxKb: parseInt(customValues.maxKb, 10),
        width: parseInt(customValues.width, 10),
        height: parseInt(customValues.height, 10),
      }),
    [examKey, docType, customValues],
  );

  /** A previous result no longer matches a changed requirement. */
  const clearResult = useCallback(() => {
    if (urlsRef.current.result) {
      URL.revokeObjectURL(urlsRef.current.result);
      urlsRef.current.result = null;
    }
    setResult(null);
    setMessage(null);
  }, []);

  const handleExamChange = (nextExam) => {
    setExamKey(nextExam);
    // If the current document is not asked for by the new exam, fall back
    // to the first document it does ask for.
    const docs = availableDocTypes(nextExam);
    if (!docs.includes(docType)) setDocType(docs[0]);
    clearResult();
  };

  const handleDocTypeChange = (nextDoc) => {
    setDocType(nextDoc);
    clearResult();
  };

  const handleCustomChange = (key, value) => {
    setCustomValues((prev) => ({ ...prev, [key]: value }));
    clearResult();
  };

  const handleFile = useCallback(
    (file) => {
      const fileProblem = validateUploadFile(file);
      if (fileProblem) {
        setMessage({ type: 'error', text: fileProblem });
        return;
      }

      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const sizeProblem = validateSourceSize(img.naturalWidth, img.naturalHeight);
        if (sizeProblem) {
          URL.revokeObjectURL(url);
          setMessage({ type: 'error', text: sizeProblem });
          return;
        }
        if (urlsRef.current.upload) URL.revokeObjectURL(urlsRef.current.upload);
        urlsRef.current.upload = url;
        setUpload({
          file,
          url,
          img,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
        clearResult();
        setMessage({
          type: 'info',
          text: 'Image loaded. Now click Fix Size to prepare the file for your form.',
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setMessage({
          type: 'error',
          text: 'The image could not be read. The file may be damaged — please try another image.',
        });
      };
      img.src = url;
    },
    [clearResult],
  );

  const handleFix = async () => {
    const specProblem = validateSpec(spec);
    if (specProblem) {
      setMessage({ type: 'error', text: specProblem });
      return;
    }
    if (!upload) {
      setMessage({ type: 'error', text: 'Please upload an image first.' });
      return;
    }

    setFixing(true);
    setMessage(null);
    try {
      const fixed = await fixImage(upload.img, spec);
      if (urlsRef.current.result) URL.revokeObjectURL(urlsRef.current.result);
      const url = URL.createObjectURL(fixed.blob);
      urlsRef.current.result = url;
      setResult({ ...fixed, url });
      setMessage(resultMessage(fixed, spec));
    } catch {
      setMessage({
        type: 'error',
        text: 'Something went wrong while processing the image. Please try again with a different image.',
      });
    } finally {
      setFixing(false);
    }
  };

  return (
    <>
      <Header />
      <main>
        <HowToUse />

        <Panel title="Resize your document">
          <PresetSelector
            examKey={examKey}
            docType={docType}
            availableDocs={availableDocs}
            customValues={customValues}
            spec={spec}
            onExamChange={handleExamChange}
            onDocTypeChange={handleDocTypeChange}
            onCustomChange={handleCustomChange}
          />

          <UploadBox onFile={handleFile} />
          <Message message={message} />
          <ResultPanel upload={upload} result={result} spec={spec} />

          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!upload || fixing}
              onClick={handleFix}
            >
              {fixing ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Fixing…
                </>
              ) : (
                'Fix Size'
              )}
            </button>
            {result && (
              <a
                className="btn btn-green"
                href={result.url}
                download={spec.fileName}
              >
                Download Fixed Image
              </a>
            )}
          </div>
        </Panel>

        <PresetTable />
        <Instructions />
      </main>
      <Footer />
    </>
  );
}

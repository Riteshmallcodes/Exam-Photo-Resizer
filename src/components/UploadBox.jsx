import { useRef, useState } from 'react';

/**
 * Dashed upload area: click, keyboard (Enter/Space) or drag-and-drop.
 * The hidden file input is reset after every pick so the candidate can
 * re-select the same file after fixing it once.
 */
export default function UploadBox({ onFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const openPicker = () => inputRef.current?.click();

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openPicker();
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  const stopAndSetDrag = (value) => (event) => {
    event.preventDefault();
    setDragging(value);
  };

  return (
    <>
      <div
        className={`dropzone${dragging ? ' drag' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload image"
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragEnter={stopAndSetDrag(true)}
        onDragOver={stopAndSetDrag(true)}
        onDragLeave={stopAndSetDrag(false)}
        onDrop={handleDrop}
      >
        <div className="dropzone-title">Click here to upload your image</div>
        <div className="dropzone-hint">
          or drag &amp; drop the file here &nbsp;|&nbsp; JPG, PNG or WebP
          &nbsp;|&nbsp; Maximum 25 MB
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
    </>
  );
}

export default function Header() {
  return (
    <>
      <div className="tricolour" aria-hidden="true" />
      <header className="site-header">
        <h1>Photo Size Fixer</h1>
        <p>
          Photograph, Signature, Thumb Impression &amp; Declaration — resized
          to the exact KB size your exam form demands
        </p>
      </header>
      <div className="notice-bar">
        <strong>Important:</strong> Your photo never leaves your phone or
        computer. All resizing happens inside your browser — nothing is
        uploaded to any server.
      </div>
    </>
  );
}

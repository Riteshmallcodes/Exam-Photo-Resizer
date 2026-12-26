/** Status line under the upload box: info, success or error. */
export default function Message({ message }) {
  if (!message) return null;
  return (
    <div className={`message ${message.type}`} role="alert">
      {message.text}
    </div>
  );
}

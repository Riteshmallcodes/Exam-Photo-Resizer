import Panel from './Panel.jsx';

const STEPS = [
  <>Select your exam and document type.</>,
  <>Upload your photo or signature image.</>,
  <>
    Click <strong>Fix Size</strong> and download the ready file.
  </>,
];

export default function HowToUse() {
  return (
    <Panel title="How to use">
      <div className="steps">
        {STEPS.map((step, index) => (
          <div className="step" key={index}>
            <span className="step-number">{index + 1}</span>
            {step}
          </div>
        ))}
      </div>
    </Panel>
  );
}

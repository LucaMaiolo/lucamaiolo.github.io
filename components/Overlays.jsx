// Full-screen effects: the TV channel switch, and the CRT glass.
export default function Overlays() {
  return (
    <>
      <div id="tv" hidden aria-hidden="true">
        <div className="lid top" /><div className="lid bot" /><div className="ln" /><div className="lab" id="tvLabel" />
      </div>
      <div id="crt" aria-hidden="true"><div className="roll" /><div className="glass" /></div>
    </>
  );
}

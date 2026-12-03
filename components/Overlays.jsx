// Full-screen effect: the TV channel switch between views.
export default function Overlays() {
  return (
    <>
      <div id="tv" hidden aria-hidden="true">
        <div className="lid top" /><div className="lid bot" /><div className="ln" /><div className="lab" id="tvLabel" />
      </div>
    </>
  );
}

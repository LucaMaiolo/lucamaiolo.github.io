// The LM/OS start-up: a black BIOS screen that types itself out from the top left, then waits
// for a key (that press is what lets the browser play the start-up chime).
// It is in the static HTML and shown by a tiny script in <head> before the first paint,
// so the site never flashes before it. lib/lmos.js fills it in.
export default function BootScreen() {
  return (
    <div id="boot" role="status" aria-label="LM/OS is starting">
      <div className="bios" id="bios">
        <div className="biosLogo" id="biosLogo" aria-hidden="true" hidden><b>LM</b><span>OS</span></div>
        {/* the cursor blinks on its own until the script arrives and starts typing */}
        <pre className="biosLog" id="biosLog" aria-hidden="true"><span className="cur" /></pre>
        <button type="button" className="biosGo" id="bootGo" hidden>
          <span id="bootGoText">Press any key to start LM/OS</span><span className="cur" />
        </button>
        <p className="biosFoot" id="biosFoot" aria-hidden="true" />
      </div>
      <pre className="starting" id="starting" hidden>Starting LM/OS...</pre>
    </div>
  );
}

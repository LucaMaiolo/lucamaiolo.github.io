import { PROJECTS } from '@/data/site';

// The project card that lifts off the deck screen, drawn as a Windows 98 window: the title bar names the
// project and its close button ejects the USB. Every project's card is in the HTML (so the details are
// readable without JavaScript and by search engines); the runtime shows the loaded one and warps it into place.
export default function Hologram() {
  return (
    <article className="holo win" id="holo" aria-live="polite">
      {PROJECTS.map((p) => (
        <div key={p.id} data-project={p.id} hidden>
          <div className="win-title">
            <span className="win-name">{p.label}</span>
            <span className="win-btns">
              <button type="button" className="win-btn" data-eject="" aria-label={`Eject ${p.label}`}><i className="g-close" aria-hidden="true" /></button>
            </span>
          </div>
          <div className="win-body">
            <div className="meta"><span>{p.kind}</span><span>{p.made}, {p.year}</span></div>
            <h2>{p.label}</h2>
            <dl>
              <dt>What</dt><dd>{p.what}</dd>
              <dt>For</dt><dd>{p.who}</dd>
              <dt>Why</dt><dd>{p.why}</dd>
              <dt>Built with</dt><dd>{p.stack}</dd>
              <dt>Pitch</dt><dd><span className="ph">[60 to 90 second pitch video goes here]</span></dd>
            </dl>
            <div className="actions">
              {p.links.map((l) =>
                l.h ? (
                  <a key={l.t} className={`hbtn ${l.primary ? 'primary' : ''}`} href={l.h} target="_blank" rel="noopener" data-scramble="">
                    <span>{l.t}</span>
                  </a>
                ) : (
                  <span key={l.t} className="hbtn soon" aria-disabled="true">{l.t}</span>
                )
              )}
              <button type="button" className="hbtn" data-eject="" data-scramble=""><span>Eject USB</span></button>
            </div>
          </div>
        </div>
      ))}
    </article>
  );
}

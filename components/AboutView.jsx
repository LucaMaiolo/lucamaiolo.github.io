import Panel from './Panel';
import Stats from './Stats';
import { ABOUT, CONTACT } from '@/data/site';

// One side of the record: a numbered tracklist, like the back of a sleeve.
function Side({ side, title, tracks }) {
  return (
    <section className="side" aria-labelledby={`side-${side}`}>
      <header>
        <span className="lbl">Side {side}</span>
        <h2 id={`side-${side}`}>{title}</h2>
      </header>
      <ol>
        {tracks.map((tr) => (
          <li key={tr.n}>
            <span className="n" aria-hidden="true">{tr.n}</span>
            <div>
              <h3>{tr.t}</h3>
              <p>{tr.d}</p>
            </div>
            {tr.see && (
              <a className="see" href={tr.see.h} data-scramble=""
                {...(tr.see.ext ? { target: '_blank', rel: 'noopener' } : {})}>
                <span>{tr.see.t}</span>
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

// About: liner notes for Luca. Static text, no 3D, so it reads well on any device.
export default function AboutView() {
  return (
    <div className="view" id="about" hidden>
      <div className="aboutv gutter">
        <header className="ahead">
          <Panel marked className="intro">
            <p className="dimtxt">Liner notes</p>
            <h1 className="name">About</h1>
            {ABOUT.intro.map((t) => <p className="lede" key={t}>{t}</p>)}
          </Panel>
          <Panel className="facts">
            <Stats rows={ABOUT.facts} />
          </Panel>
        </header>

        <div className="sides">
          <Side side="A" title="Code" tracks={ABOUT.sideA} />
          <Side side="B" title="Away from the keyboard" tracks={ABOUT.sideB} />
        </div>

        <footer className="reach">
          <p className="dimtxt">Get in touch</p>
          <div className="row">
            <a className="load" href={`mailto:${CONTACT.email}`} data-scramble="">
              <span className="sq" aria-hidden="true" /><span>{CONTACT.email}</span>
            </a>
            <a className="hbtn" href={CONTACT.linkedin} target="_blank" rel="noopener" data-scramble=""><span>LinkedIn</span></a>
            <a className="hbtn" href={CONTACT.github} target="_blank" rel="noopener" data-scramble=""><span>GitHub</span></a>
          </div>
        </footer>
      </div>
    </div>
  );
}

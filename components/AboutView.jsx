import Panel from './Panel';
import Stats from './Stats';
import { ABOUT, CONTACT } from '@/data/site';

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'skills', label: 'Skills' },
  { id: 'offhours', label: 'Off hours' },
];

// About: a small desktop. Every window is a real Windows 98 window (drag, minimise, close),
// and System Properties has working tabs (wired in lib/lmos.js).
export default function AboutView() {
  return (
    <div className="view" id="about" hidden>
      <section className="aboutv gutter">
        <h1 className="name display">About</h1>

        <Panel className="readme" title="readme.txt - Notepad">
          <div className="txt">
            {ABOUT.readme.map((t) => <p key={t}>{t}</p>)}
          </div>
        </Panel>

        <Panel className="sysprops" title="System Properties">
          <div className="tabs" role="tablist" aria-label="System Properties">
            {TABS.map((t, i) => (
              <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-controls={`pane-${t.id}`}
                aria-selected={i === 0 ? 'true' : 'false'} tabIndex={i === 0 ? 0 : -1}>{t.label}</button>
            ))}
          </div>
          <div className="panes">
            <div className="pane" role="tabpanel" id="pane-general" aria-labelledby="tab-general">
              <div className="sys">
                <div className="mono" aria-hidden="true">LM</div>
                <div>
                  <p className="dimtxt">System</p>
                  <p className="os">LM/OS 2026.12</p>
                  <Stats rows={ABOUT.general} />
                </div>
              </div>
            </div>
            <div className="pane" role="tabpanel" id="pane-skills" aria-labelledby="tab-skills" hidden>
              <p className="dimtxt">Installed, and where you can see each one running</p>
              <ul className="devlist">
                {ABOUT.skills.map((s) => (
                  <li key={s.t}>
                    <div><b>{s.t}</b><span>{s.d}</span></div>
                    <a className="see" href={s.see.h} data-scramble=""
                      {...(s.see.ext ? { target: '_blank', rel: 'noopener' } : {})}><span>{s.see.t}</span></a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pane" role="tabpanel" id="pane-offhours" aria-labelledby="tab-offhours" hidden>
              <p className="dimtxt">Away from the keyboard</p>
              <ul className="devlist">
                {ABOUT.offHours.map((s) => (
                  <li key={s.t}><div><b>{s.t}</b><span>{s.d}</span></div></li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>

        <Panel className="ripping" title="Songs I’ve been ripping">
          <div className="listview">
            {/* scrolls on its own: data-lenis-prevent keeps the page's smooth scroll from taking the mouse wheel */}
            <div className="listscroll" data-lenis-prevent="">
              <table className="playlist">
                <thead>
                  <tr><th scope="col">#</th><th scope="col">Title</th><th scope="col">Artist</th></tr>
                </thead>
                <tbody>
                  {ABOUT.ripping.map((s, i) => (
                    <tr key={s.t} className={s.url ? undefined : 'nolink'}>
                      <td className="no">{i + 1}</td>
                      <td>
                        {s.url
                          ? <a className="song" href={s.url} target="_blank" rel="noopener" aria-label={`${s.t} by ${s.a}, on SoundCloud (opens in a new tab)`}>{s.t}</a>
                          : s.t}
                      </td>
                      <td>{s.a}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="status">{ABOUT.ripping.length} songs on repeat. Pick one to play it</p>
        </Panel>

        <Panel className="contact" title="Get in touch">
          <label className="fld">
            <span>Email</span>
            <input type="text" readOnly value={CONTACT.email} aria-label="Email address" />
          </label>
          <div className="actions">
            <a className="hbtn primary" href={`mailto:${CONTACT.email}`} data-scramble=""><span>Email me</span></a>
            <a className="hbtn" href={CONTACT.linkedin} target="_blank" rel="noopener" data-scramble=""><span>LinkedIn</span></a>
            <a className="hbtn" href={CONTACT.github} target="_blank" rel="noopener" data-scramble=""><span>GitHub</span></a>
            <a className="hbtn" href={CONTACT.soundcloud} target="_blank" rel="noopener" data-scramble=""><span>SoundCloud</span></a>
          </div>
        </Panel>
      </section>
    </div>
  );
}

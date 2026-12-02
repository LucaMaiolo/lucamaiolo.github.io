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
          <ol className="playlist">
            {ABOUT.ripping.map((s, i) => (
              <li key={s.t}>
                <span className="no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="tr"><b>{s.t}</b><span>{s.a}</span></span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel className="contact" title="Get in touch">
          <label className="fld">
            <span>Email</span>
            <input type="text" readOnly value={CONTACT.email} aria-label="Email address" />
          </label>
          <div className="actions">
            <button type="button" className="hbtn primary" id="copyEmail" data-scramble=""><span>Copy email</span></button>
            <a className="hbtn" href={CONTACT.linkedin} target="_blank" rel="noopener" data-scramble=""><span>LinkedIn</span></a>
            <a className="hbtn" href={CONTACT.github} target="_blank" rel="noopener" data-scramble=""><span>GitHub</span></a>
          </div>
        </Panel>
      </section>
    </div>
  );
}

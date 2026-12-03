import Panel from './Panel';
import Stats from './Stats';
import { HOME_STATS, PROJECTS } from '@/data/site';

// Home: a scroll story. One USB stick spins, the other two slide out, then "Load projects".
// The scan log and stats stay pinned for the whole story, so they live in the same section as the button.
export default function HomeView() {
  return (
    <div className="view" id="home">
      <section className="chapter ch1 gutter">
        {/* phones: the name block and an empty stage below it fill the first screen, so the stick has a clear spot */}
        <div className="hero">
        <Panel className="tl" marked>
          <h1 className="name display">Luca<br />Maiolo</h1>
          <p className="bio">
            Computer Science student at John Abbott College in Montreal. I build web apps and study how they get broken into.
          </p>
          <a className="btn" href="#projects" data-scramble=""><span>Load projects</span></a>
        </Panel>
        <div className="stage" id="stage1" aria-hidden="true" />
        </div>
        <Panel as="nav" className="tr quick" aria-label="Projects" title="Jump to a project">
          <ul>
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`} data-scramble="" style={{ '--c': p.color }}>
                  <span className="d" aria-hidden="true" />
                  <span>{p.tag}</span>
                  <span className="st">{p.kind}</span>
                </a>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="bl" title="Profile">
          <Stats rows={HOME_STATS} />
        </Panel>
        <div className="br"><span className="scrollcue">Scroll<i aria-hidden="true" /></span></div>
      </section>

      <section className="chapter ch2 gutter">
        <Panel className="scanlog" title="Scan log">
          <pre id="scanlog" aria-live="off" />
        </Panel>
        <Panel className="offhours" title="Away from the keyboard">
          <p>I teach swimming to kids aged 1 to 16 and coach a competitive group aged 9 to 12.</p>
          <p>I debate with JACMUN, John Abbott&rsquo;s Model UN club, and I&rsquo;m learning to DJ, which is where the deck on the next page comes from.</p>
        </Panel>
        {/* phones: the sticks get a screen of their own here. The stage pins while the three split and line up */}
        <div className="track" aria-hidden="true"><div className="stage" id="stage2" /></div>
        <div className="cta">
          <p>Three projects, one stick each</p>
          <button type="button" className="btn load" id="loadBtn" data-scramble="">
            <span>Load projects</span>
          </button>
        </div>
      </section>
    </div>
  );
}

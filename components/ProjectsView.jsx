import Panel from './Panel';
import Stats from './Stats';
import { PROJECTS } from '@/data/site';

// Projects: the DJ deck. Pick a USB from the crate (or click one on the table) to load it.
export default function ProjectsView() {
  return (
    <div className="view" id="projects" hidden>
      <div className="pv" />
      <Panel as="section" className="crate" aria-label="USB crate" title="USB crate">
        <p>Pick a USB, or click one on the table</p>
        <ul id="crateList">
          {PROJECTS.map((p) => (
            <li key={p.id}>
              <button type="button" id={`pick-${p.id}`} data-pick={p.id} aria-pressed="false" style={{ '--c': p.color }} data-scramble="">
                <span className="d" aria-hidden="true" />
                <span>{p.tag}</span>
                <span className="st">Load</span>
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <p className="pvhint" id="pvhint">Pick a USB to load it</p>
      {/* the CDJ model is CC BY 4.0, which asks for this credit wherever it is shown */}
      <p className="credit"><a href="https://sketchfab.com/3d-models/dj-disc-4115b33db36c4f768bfecb2da2272b82" target="_blank" rel="noopener">CDJ model: DJ disc by photon (that one larry)</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>
      <header className="pvtitle" id="pvtitle">
        <h1 className="name display">Projects</h1>
      </header>

      <Panel as="section" className="deckstat" id="deckstat" aria-label="Deck status" title="Now loaded">
        <Stats rows={[
          ['Project', 'Nothing yet', 'dsSlot'],
          ['Context', '--', 'dsType'],
          ['Built with', '--', 'dsStack'],
          ['Year', '--', 'dsYear'],
        ]} />
      </Panel>

    </div>
  );
}

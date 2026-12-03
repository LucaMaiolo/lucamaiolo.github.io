import HomeView from '@/components/HomeView';
import ProjectsView from '@/components/ProjectsView';
import SoonView from '@/components/SoonView';
import AboutView from '@/components/AboutView';
import BottomBar from '@/components/BottomBar';
import BootScreen from '@/components/BootScreen';
import Overlays from '@/components/Overlays';
import Hologram from '@/components/Hologram';
import LmosRuntime from '@/components/LmosRuntime';
import { PROJECTS } from '@/data/site';

// The whole site is one "screen": every view is rendered here as static HTML at build time,
// and LmosRuntime brings it to life in the browser (3D scenes, routing, channel switches).
export default function Page() {
  return (
    <>
      {/* the 3D canvas sits under the page content */}
      <canvas id="scene" aria-hidden="true" />
      <div id="screen">
        <div id="scroller" tabIndex={-1}>
          {/* one content box for Lenis (smooth scroll) to measure */}
          <div id="scrollContent">
          <HomeView />
          <div className="locks" id="locks" aria-hidden="true">
            {PROJECTS.map((p) => (
              <div className="lock" key={p.id} data-lock={p.id}>
                <div className="box" />
                <b>{p.tag}</b>
                <span>{p.kind}</span>
              </div>
            ))}
          </div>
          <ProjectsView />
          <AboutView />
          <SoonView />
          </div>
        </div>
        <BottomBar />
        <div className="toast" id="toast" hidden />
      </div>
      {/* the hologram animates every frame while it unfolds, so it sits outside #screen on its own layer */}
      <Hologram />
      <BootScreen />
      <Overlays />
      <LmosRuntime />
    </>
  );
}

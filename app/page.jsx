import CrtFilter from '@/components/CrtFilter';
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
// and LmosRuntime brings it to life in the browser (3D scenes, routing, CRT effects).
export default function Page() {
  return (
    <>
      <CrtFilter />
      {/* the 3D canvas sits under the bent glass, not inside it: it bends itself on the GPU,
          so the SVG bend only has to redo the (mostly still) text layer */}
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
      {/* the hologram animates every frame while it unfolds, so it floats above the bent glass instead of inside it */}
      <Hologram />
      {/* the crosshair moves on every mouse move, so it lives outside the bent glass too */}
      <div id="xh" hidden aria-hidden="true">
        <svg><path className="v" /><path className="h" /></svg>
        <i className="p" />
      </div>
      <BootScreen />
      <Overlays />
      <LmosRuntime />
    </>
  );
}

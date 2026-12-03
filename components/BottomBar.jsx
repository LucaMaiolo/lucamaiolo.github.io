import { CHANNELS, CONTACT } from '@/data/site';

// a 16px Windows 98 wire wastebasket, drawn on the pixel grid
function BinIcon() {
  return (
    <svg className="bin-i" viewBox="0 0 16 16" width="16" height="16" shapeRendering="crispEdges" aria-hidden="true">
      <path className="bin-paper" d="M5 1h3v1h2v1h1v2H4V3h1z" />
      <path className="bin-rim" d="M2 5h12v2H2z" />
      <path className="bin-body" d="M3 7h10l-1 8H4z" />
      <path className="bin-mesh" d="M5 8h1v6H5zM7.5 8h1v6h-1zM10 8h1v6h-1z" />
    </svg>
  );
}

export default function BottomBar() {
  return (
    <footer className="bar">
      <nav aria-label="Main">
        {/* Index is the page you land on; the runtime moves the mark when the channel changes */}
        {CHANNELS.map((c) => (
          <a key={c.key} href={c.href} data-view={c.key} data-scramble="" aria-current={c.key === 'home' ? 'page' : undefined}>{c.label}</a>
        ))}
      </nav>
      <div className="right">
        {/* a closed window goes in the Recycle Bin (wired in lib/lmos.js); the bin only shows up once something is in it */}
        <span className="binwrap" id="binWrap" hidden>
          <button type="button" className="ghost-btn bin" id="bin" aria-haspopup="menu" aria-expanded="false" aria-controls="binMenu">
            <BinIcon /><span className="bin-l">Recycle Bin</span><b className="bin-n" id="binCount">0</b>
          </button>
          <div className="binmenu" id="binMenu" role="menu" aria-label="Recycle Bin" hidden>
            <span className="binmenu-side" aria-hidden="true">Recycle Bin</span>
            <div className="binmenu-items">
              <div id="binList" role="none" />
              <hr role="separator" />
              <button type="button" role="menuitem" id="binAll">Restore all</button>
            </div>
          </div>
        </span>
        <span className="clock" id="clock" aria-label="Montreal time">MTL --:--:--</span>
        <a className="ext" href={CONTACT.github} target="_blank" rel="noopener" data-scramble=""><span>GitHub</span></a>
        <a className="ext" href={CONTACT.linkedin} target="_blank" rel="noopener" data-scramble=""><span>LinkedIn</span></a>
        <button type="button" className="ghost-btn reboot" id="reboot" data-scramble="">Reboot</button>
        <a className="ping" id="ping" href={`mailto:${CONTACT.email}`} data-scramble="">Ping me</a>
      </div>
    </footer>
  );
}

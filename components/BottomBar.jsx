import { CHANNELS, CONTACT } from '@/data/site';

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
        <span className="clock" id="clock" aria-label="Montreal time">MTL --:--:--</span>
        <a className="ext" href={CONTACT.github} target="_blank" rel="noopener" data-scramble=""><span>GitHub</span></a>
        <a className="ext" href={CONTACT.linkedin} target="_blank" rel="noopener" data-scramble=""><span>LinkedIn</span></a>
        <button type="button" className="ghost-btn reboot" id="reboot" data-scramble="">Reboot</button>
        <a className="ping" id="ping" href={`mailto:${CONTACT.email}`} data-scramble="">Ping me</a>
      </div>
    </footer>
  );
}

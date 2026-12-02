import './globals.css';

export const metadata = {
  metadataBase: new URL('https://lucamaiolo.github.io'),
  title: 'Luca Maiolo | LM/OS',
  description: 'Portfolio of Luca Maiolo, a Computer Science student at John Abbott College in Montreal who builds web apps and studies how they get broken into.',
  openGraph: {
    title: 'Luca Maiolo | LM/OS',
    description: 'Projects on USB sticks, loaded into a DJ deck. The portfolio of Luca Maiolo.',
    url: '/',
    type: 'website',
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230a0a0c'/%3E%3Ctext x='16' y='22' font-family='monospace' font-size='15' font-weight='700' text-anchor='middle' fill='%23ff6a55'%3ELM%3C/text%3E%3C/svg%3E",
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

const FONTS = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;500;600;700&family=VT323&family=IBM+Plex+Sans:wght@500&family=Permanent+Marker&display=swap';

// Runs before the first paint: on a visitor's first load of the session, show the boot screen
// straight away so the site never flashes before it. lib/lmos.js takes it from there.
const BOOT_FIRST = "try{if(sessionStorage.getItem('lm-booted')!=='1')document.documentElement.classList.add('booting')}catch(e){document.documentElement.classList.add('booting')}";
const BOOT_CSS = 'html.booting,html.booting body{background:#000}html.booting #boot{display:block}';

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_FIRST }} />
        <style dangerouslySetInnerHTML={{ __html: BOOT_CSS }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS} />
        {/* without the runtime, show every project card as plain text instead of the deck */}
        <noscript>
          <style>{'#holo [data-project][hidden]{display:block!important}#holo{position:static;opacity:1;width:auto;margin:24px var(--side)}.pv,.locks,.crate,.deckstat,.pvhint,.pvtitle,[data-eject]{display:none!important}'}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}

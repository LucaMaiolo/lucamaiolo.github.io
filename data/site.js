// Everything the site says lives here, so content changes never touch the 3D code.

export const CONTACT = {
  email: 'lucamaiolo07@gmail.com',
  linkedin: 'https://www.linkedin.com/in/lucamaiolo',
  github: 'https://github.com/LucaMaiolo',
  soundcloud: 'https://soundcloud.com/lucaagainagainagainagain',
};

// One project per USB stick. `tag` is the short name used on labels and the crate list.
export const PROJECTS = [
  {
    id: 'jacpot', label: 'JACpot', tag: 'JACpot', kind: 'Student marketplace', color: '#f2a93b',
    stack: 'Kotlin', made: 'School project', year: '2026',
    what: 'A marketplace where John Abbott students buy and sell textbooks, calculators and other supplies to each other.',
    who: 'Students who want cheaper used materials, and students selling what they no longer need, without meeting strangers on Kijiji.',
    why: 'Finding cheap school supplies means jumping through a lot of hoops. This puts the whole school in one place.',
    links: [{ t: 'Open the repo', h: 'https://github.com/JACpot-Student-Marketplace/JACpot-Student-Marketplace', primary: true }],
  },
  {
    id: 'very-safe', label: 'very-very-very-safe-100-percent', tag: 'very-very-very-safe', short: 'very-very-\nvery-safe',
    kind: 'IP logger demo', color: '#ff5d63', stack: 'Web app on Vercel', made: 'School project', year: '2026',
    what: 'A security awareness demo. One click on an innocent-looking link shows you your IP address, rough location and browser.',
    who: 'Everyday people who click links without thinking, and anyone teaching basic online safety.',
    why: 'Built out of my interest in offensive security. It only logs visitors who open it on purpose, and explains how to protect yourself.',
    links: [
      { t: 'Open the repo', h: 'https://github.com/LucaMaiolo/very-very-very-safe-100-percent', primary: true },
      { t: 'Try the live demo', h: 'https://heyloggy.vercel.app' },
    ],
  },
  {
    id: 'jachl', label: 'JACHL', tag: 'JACHL', kind: 'Arcade hockey game', color: '#64cdf2',
    stack: 'JavaScript, Matter.js', made: 'Game Programming final', year: '2026',
    what: 'Top-down arcade hockey in the browser. First to 7 wins.',
    who: 'Anyone who wants a quick pick-up-and-play hockey match.',
    why: 'I built the shooting and passing system and the AI that switches between chase, attack and defend when possession changes.',
    links: [{ t: 'Play it on itch.io', h: 'https://mayofm.itch.io/jachl', primary: true }],
  },
];

// About page: a little desktop of Windows 98 windows. System Properties holds the facts in three tabs,
// Notepad holds the intro, and a small dialog holds the contact details.
export const ABOUT = {
  readme: [
    'What\u2019s up, I\u2019m Luca! I\u2019m a third-year Computer Science student at John Abbott College in Montreal, and I\u2019m graduating in June 2027.',
    'I\u2019m interested in security because I love breaking things (nothing illegal, I promise). Web development is really cool too, and I love making super interactive websites.',
    'When I\u2019m not coding, I\u2019m usually DJing. My mixes are on SoundCloud, with more on the way. I also coach and teach swimming lessons to kids aged 1 to 16, and I\u2019m a member of John Abbott\u2019s Model UN club.',
  ],
  general: [
    ['Registered to', 'Luca Maiolo'],
    ['School', 'John Abbott College'],
    ['Program', 'Computer Science'],
    ['Graduating', 'June 2027'],
    ['Based in', 'Montreal, QC'],
    ['Interests', 'Web development, security'],
  ],
  // each skill names the project where you can see it
  skills: [
    { t: 'React and Next.js', d: 'My strongest tool. This site is a Next.js app.', see: { t: 'Source', h: 'https://github.com/LucaMaiolo/lucamaiolo.github.io', ext: true } },
    { t: 'Web security', d: 'An IP logger demo that shows what one click gives away.', see: { t: 'very-very-very-safe', h: '#very-safe' } },
    { t: 'JavaScript, Matter.js', d: 'Arcade hockey: shooting, passing and the AI teammate.', see: { t: 'JACHL', h: '#jachl' } },
    { t: 'Kotlin', d: 'A marketplace for John Abbott students.', see: { t: 'JACpot', h: '#jacpot' } },
    { t: 'three.js', d: 'The USB sticks and the CDJ on this site.', see: { t: 'Projects', h: '#projects' } },
  ],
  // the playlist window: what I've been playing on repeat lately. Each row opens the track on SoundCloud
  ripping: [
    { t: 'The Ceiling', a: 'Westend, Olivia Sebastianelli', url: 'https://soundcloud.com/expertsonly/westend-the-ceiling-extended' },
    { t: 'Just A Little Bit More', a: 'Mau P', url: 'https://soundcloud.com/realmaup/just-a-little-bit-more' },
    { t: 'SIGNAL', a: 'ISOKNOCK (ISOxo, Knock2), London Mars', url: 'https://soundcloud.com/isoknock/signal' },
    { t: 'DON\u2019T BELIEVE IT (GRiZ Remix)', a: 'John Summit, GRiZ', url: 'https://soundcloud.com/johnsummit/dont-believe-it-griz-remix' },
    { t: 'NO BROKE BOYS', a: 'Crankdat, ALLEYCVT', url: 'https://soundcloud.com/crankdatmusic/no-broke-boys-crankdat-alleycvt-remix' },
    // the DJ setlist, in play order. A song with no `url` has no SoundCloud upload, so its row is plain text
    { t: 'Jealous (I Ain\u2019t With It) (Dillon Francis Remix)', a: 'Chromeo, Dillon Francis', url: 'https://soundcloud.com/chromeo/jealous-dillon-francis-remix' },
    { t: 'Heard It Like This', a: 'ACRAZE, Joey Valence & Brae', url: 'https://soundcloud.com/acraze-3/heard-it-like-this' },
    { t: 'Movement (WILSØN. House Flip)', a: 'Crankdat, WILSØN.', url: 'https://soundcloud.com/wilson_sounds/movementflip' },
    { t: 'Grove St. Party', a: 'Proppa, Waka Flocka Flame', url: 'https://soundcloud.com/itsproppa/grove-st-party' },
    { t: 'NO POLE (LUCKY Remix)', a: 'Don Toliver, LUCKY', url: 'https://soundcloud.com/imluckysounds/don-toliver-no-pole-lucky-remix' },
    { t: 'The Middle', a: 'The Chainsmokers, Crankdat', url: 'https://soundcloud.com/thechainsmokers/the-middle' },
    { t: 'it boy (Zoey808 Remix)', a: 'bbno$, Zoey808', url: 'https://soundcloud.com/zzzoey808/bbno-it-boy-zoey808-remix' },
    { t: 'La Mamá De La Mamá (AYDO8 Flip)', a: 'El Alfa, CJ, El Cherry Scom, AYDO8', url: 'https://soundcloud.com/aydo8-official/el-alfa-la-mama-de-la-mama' },
    { t: 'SHADOWS (Kade Findley x BLOOM Remix)', a: 'John Summit, LAVINIA, Kade Findley, BLOOM', url: 'https://soundcloud.com/user766853903/john-summit-shadows-bloom-x' },
    { t: 'MAMI (Hairitage Remix)', a: 'Chris Lorenzo, COBRAH, Hairitage', url: 'https://soundcloud.com/hairitage/mami-hairitage-remix-chris-lorenzo-cobrah' },
    { t: 'BASS CANNON (Crankdat Remix)', a: 'Crankdat', url: 'https://soundcloud.com/crankdatmusic/bass-cannon-crankdat-remix' },
    { t: 'LIGHTS GO OUT (AYDO8 Flip)', a: 'John Summit, AYDO8', url: 'https://soundcloud.com/aydo8-official/john-summit-lights-go-out' },
    { t: 'Like I Like It (Zoey808 Remix)', a: 'Mau P, Zoey808', url: 'https://soundcloud.com/zzzoey808/likeit' },
    { t: 'Addicted To You (Hairitage Remix)', a: 'Hairitage', url: 'https://soundcloud.com/hairitage/addicted-hairitage-remix' },
    { t: 'ROOSTER', a: 'Whethan, Waka Flocka Flame, Denzel Curry, BKTHERULA', url: 'https://soundcloud.com/whethan/rooster' },
    { t: 'WASSUP (AYDO8 Flip)', a: 'Joey Valence & Brae, JPEGMAFIA, AYDO8', url: 'https://soundcloud.com/aydo8-official/jvb-jpegmafia-wassup-aydo8-flip' },
    { t: 'SaWaDiKa', a: 'LISA', url: 'https://soundcloud.com/lisa96578/sawadika' },
    { t: 'SURROUND SOUND (Crankdat Remix)', a: 'Crankdat', url: 'https://soundcloud.com/crankdatmusic/surround-sound-crankdat-remix' },
    { t: 'THRASH (PARTY STARTER)', a: 'ISOKNOCK (ISOxo, Knock2)', url: 'https://soundcloud.com/isoknock/thrash' },
    { t: 'War Hero', a: 'Don Toliver', url: 'https://soundcloud.com/dontoliver/war-hero' },
    { t: 'ROCK THAT BODY (WHALES Remix)', a: 'The Black Eyed Peas, WHALES', url: 'https://soundcloud.com/whalesfm/rock-that-body-remix' },
    { t: 'PAPARAZZI (WHALES Remix)', a: 'Lady Gaga, WHALES', url: 'https://soundcloud.com/whalesfm/paparazzi-remix' },
    { t: 'Everyday (Everyday)', a: 'Joost', url: 'https://soundcloud.com/joost77290/everyday-everyday' },
    { t: 'REDLINE DASH', a: 'Skrillex', url: 'https://soundcloud.com/skrillex/redline-dash' },
    { t: 'Body (STUCA x LIU KANG Remix)', a: 'Don Toliver, STUCA, LIU KANG', url: 'https://soundcloud.com/stucamusic/don-toliver-body-stuca-liu-kang-remix' },
    { t: 'Zombie Nation x Space Jam (Netgate Dubstep VIP Edit)', a: 'Tape B, Zeds Dead, Subtronics, Netgate', url: 'https://soundcloud.com/netgateremixes/zombie-nation-x-space-jam' },
    { t: 'Work x Lunatic x The End x Kernkraft 400 x MFU x ID', a: 'FaFuze' },
    { t: 'Scream Beamer (NIMBVS Edit)', a: 'Ray Volpe, Subtronics, NIMBVS', url: 'https://soundcloud.com/musicbynimbvs/scream-beamer' },
    { t: 'MERCY (Zoey808 Remix)', a: 'Zoey808', url: 'https://soundcloud.com/zzzoey808/mercy-zoey808-remix' },
    { t: 'Hard In The Paint (Zoey808 Flip)', a: 'Zoey808', url: 'https://soundcloud.com/zzzoey808/hard-in-the-paint-zoey808-flip' },
    { t: 'Low (SPORTMODE Remix)', a: 'Flo Rida, T-Pain, SPORTMODE', url: 'https://soundcloud.com/sportmodemusic/appl-bottom-jeanz' },
    { t: 'B.O.B.', a: 'Subtronics, Crankdat', url: 'https://soundcloud.com/subtronics/b-o-b' },
    { t: 'Movement (Wooli & Kompany Remix)', a: 'Crankdat, Wooli, Kompany', url: 'https://soundcloud.com/crankdatmusic/movement-remix' },
    { t: 'Housewife (NGHTMRE Remix)', a: 'Tate McRae, NGHTMRE', url: 'https://soundcloud.com/nghtmre/housewife-remix' },
    { t: 'A Little Bit (SPORTMODE & NEOTEK Flip)', a: 'Kaskade, Crankdat, SPORTMODE, NEOTEK', url: 'https://soundcloud.com/neotekbeats/kaskade-crankdate-a-little-bit' },
    { t: 'BADDADAN (Crankdat Remix)', a: 'Crankdat', url: 'https://soundcloud.com/crankdatmusic/baddadan-crankdat-remix-2025' },
    { t: 'TRAFIK!', a: 'Käärijä, Joost', url: 'https://soundcloud.com/kaarija-music/trafik' },
    { t: 'Buurman Uit Berlijn (Radio Edit)', a: 'MCR-T, Joost', url: 'https://soundcloud.com/mcr-t/buurman-uit-berlijn-radio-edit' },
    { t: 'Filthy Dog', a: 'Joost', url: 'https://soundcloud.com/joost77290/filthy-dog' },
    { t: 'Kyoto (FIXION Flip)', a: 'Skrillex, FIXION', url: 'https://soundcloud.com/fixion_official/kyoto-fixion-flip-final' },
    { t: 'TRIPPIN', a: 'BUNT., Mapei', url: 'https://soundcloud.com/buntmusic/trippin' },
    { t: 'ONE MORE TIME (Zoey808 Flip)', a: 'Daft Punk, Zoey808', url: 'https://soundcloud.com/zzzoey808/one-more-time-zoey808-flip' },
    { t: 'Winny (GorillaT & Zoey808 Flip)', a: 'Fred again.., Sammy Virji, GorillaT, Zoey808', url: 'https://soundcloud.com/gorillat/fred-again-sammy-virji-winny-gorillat-zoey808-flip' },
    { t: 'Runaway (U & I)', a: 'Ian Asher, Galantis', url: 'https://soundcloud.com/ianasher/runaway-u-i' },
    { t: 'Say', a: 'adjustors1k', url: 'https://soundcloud.com/adjustors1k/say' },
    { t: 'NOKIA (Kelland Remix)', a: 'Drake, Kelland', url: 'https://soundcloud.com/kelland/drake-nokia-kelland-remix-free-download' },
  ],
  offHours: [
    { t: 'Swim instructor and coach', d: 'I teach lessons to kids aged 1 to 16 and coach a competitive group aged 9 to 12.' },
    { t: 'DJ', d: 'Still learning to mix. It\u2019s why the Projects page is a CDJ.' },
    { t: 'JACMUN', d: 'John Abbott\u2019s Model UN club.' },
  ],
};

// Bottom bar channels. Pages marked `soon` show the "no signal" screen for now.
export const CHANNELS = [
  { key: 'home', label: 'Index', href: '#' },
  { key: 'projects', label: 'Projects', href: '#projects' },
  { key: 'about', label: 'About', href: '#about' },
  { key: 'hackathons', label: 'Hackathons', href: '#hackathons', soon: 'Hackathons' },
];

export const HOME_STATS = [
  ['Status', 'Class of 2027'],
  ['Base', 'Montreal, QC'],
  ['Focus', 'Web dev, security'],
  ['Off hours', 'Swim coach, JACMUN, DJ'],
];

// The boot screen: a late-90s PC start-up (BIOS power-on self test), typed out top to bottom.
// Each entry is one line; [label, value] pairs are lined up on the colon.
export const BIOS = {
  title: 'LM/OS BIOS v26.12',
  copyright: 'Copyright (C) 2026, Luca Maiolo',
  board: 'JAC-2027 Student Board, Montreal QC',
  specs: [['Main Processor', 'Luca Maiolo, Computer Science'], ['Graduation', 'June 2027']],
  memoryK: 65536,
  // the projects show up as drives
  drives: [['Primary Master', 'JACPOT'], ['Primary Slave', 'VERY-VERY-VERY-SAFE'], ['Secondary Master', 'JACHL'], ['Secondary Slave', 'None (first hackathon pending)']],
  devices: ['DDJ-FLX4', 'Swim whistle', 'JACMUN placard'],
};

export const SCAN_LINES = [
  ['Mount /dev/usb', 'ok'], ['Found jacpot.kt', 'ok'], ['Found very-safe', '100% safe'],
  ['Found jachl.js', 'ok'], ['3 sticks ready', 'ok'], ['Waiting for load', 'now', true],
];

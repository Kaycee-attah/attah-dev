// ─── CASE STUDY DATA ──────────────────────────────────────────
// All case study content lives here.
// When Admin panel is built, these will be fetched
// from the database instead.

export const fuegeCaseStudy = {
  id: 'fuege',
  name: 'Fuege',
  tagline: '3D Furniture Customizer',
  liveUrl: 'https://fuege.netlify.app',
  githubUrl: 'https://github.com/Kaycee-attah',
  stack: ['Vue 3', 'Three.js', 'Pinia', 'Flutterwave', 'Vite'],
  timeline: '6 weeks · 2024',
  role: 'Solo frontend developer',
  status: 'Live',

  overview:
    'Fuege is a real-time 3D furniture customizer that lets customers configure sofas, chairs, and sectionals (swapping materials, colours, and fabric types) before paying via Flutterwave. Built entirely as a frontend project with Three.js handling the 3D rendering.',

  problem:
    'Most furniture e-commerce sites show static product photos. Customers can\'t visualise how a sofa would look in brown leather vs grey cotton, or how a sectional looks from different angles. This leads to purchase hesitation and returns. Fuege needed to solve this with a real-time 3D experience that felt fast, not like a loading screen.',

  metrics: [
    { value: '60fps',  label: 'Texture swap speed',    sub: 'No frame drops on material change' },
    { value: '1.2s',   label: 'Initial load time',     sub: 'Down from 8s before optimisation' },
    { value: '95+',    label: 'Lighthouse score',       sub: 'Performance + accessibility' },
    { value: '6',      label: 'Furniture models',       sub: 'Sofa, chair, sectional + variants' },
  ],

  challenges: [
    {
      id: 'load-time',
      title: '8 second load time',
      problem:
        'Three.js models and high-res textures were loading all at once on page load. The initial bundle was enormous: users were waiting 8+ seconds before seeing anything.',
      solution:
        'Implemented lazy loading for all 3D models: only the currently selected furniture loads upfront. Remaining models load in the background after initial paint. Textures are cached after first load so subsequent swaps are instant.',
      outcome: 'Load time dropped from 8s to 1.2s.',
    },
    {
      id: 'texture-swap',
      title: 'Texture swapping performance',
      problem:
        'Early implementation re-created the Three.js material object on every colour or fabric change, causing a visible flash and frame drop each time a user selected a new option.',
      solution:
        'Switched to mutating the existing material object in place rather than replacing it. Pre-loaded all texture maps for the current model into memory on first render so swaps became near-instant property updates.',
      outcome: 'Texture swaps now run at 60fps with no visible flash.',
    },
    {
      id: 'payment',
      title: 'Flutterwave integration with dynamic pricing',
      problem:
        'Each customisation combination (colour + fabric + model) produces a different final price. The Flutterwave checkout needed to reflect the exact configured price, not a base price.',
      solution:
        'Built a reactive price calculator in Pinia that tracks the selected base model, colour modifier, and fabric upcharge. The final computed price is passed directly to the Flutterwave payment modal at checkout.',
      outcome: 'Accurate per-configuration pricing with zero manual calculation.',
    },
  ],

  screenshots: [
  {
    id: 'hero',
    path: '/images/fuege/fuege-hero.png',
    caption: 'Homepage hero: "Welcome to Our Furniture Store" with gradient banner',
  },
  {
    id: 'collections',
    path: '/images/fuege/fuege-collections.png',
    caption: 'Featured collections: 6 furniture products with Naira pricing',
  },
  {
    id: 'customizer-cotton',
    path: '/images/fuege/fuege-customizer-cotton.png',
    caption: '3D customizer: cotton material selected, real-time texture swap',
  },
  {
    id: 'customizer-orbit',
    path: '/images/fuege/fuege-customizer-orbit.png',
    caption: '360° orbit: users inspect furniture from any angle',
  },
  {
    id: 'mid-century',
    path: '/images/fuege/fuege-mid-century.png',
    caption: 'Mid-century modern: full customizer panel with colour swatches',
  },
],

  learnings: [
    'Three.js performance is almost entirely about what you load and when: lazy loading was the single biggest win.',
    'Mutating objects in place is sometimes the right call. React\'s immutability patterns don\'t always translate to Three.js.',
    'Pinia\'s computed stores are extremely well-suited to reactive price calculation: this would have been messier in Vuex.',
  ],
}

export const hmsCaseStudy = {
  id: 'hms',
  name: 'Oneflare Chekka',
  tagline: 'Hotel operations platform (formerly Oneflare HMS)',
  liveUrl: '#',
  githubUrl: '#',
  stack: ['Next.js 16', 'React 19', 'TypeScript', 'TanStack Query', 'IndexedDB', 'Service worker (Serwist)', 'Tailwind CSS v4', 'Zod'],
  timeline: 'Mar 2026 – Present',
  role: 'Frontend Engineer',
  status: 'In production · Private',
  permission: 'Screenshots shown with permission from Oneflare Technologies. Taken on the test hotel, with account numbers and contact details hidden.',

  overview:
    'Chekka (first built as Oneflare HMS) is the platform hotels use to run every department: the front desk, reservations, housekeeping, inventory and warehouse, purchasing, staff, payments and more than 20 reports, across one hotel or a group of branches. I joined as a frontend engineer in March 2026 and have written 176 of its 381 commits. Since the first version of this case study the app has grown from a reporting dashboard into a full operations tool: it now works offline, controls what each staff member can do down to single buttons, takes payments through its own wallet, prints receipts and purchase orders, and has an in-app help assistant.',

  problem:
    'Hotels were running on disconnected tools: spreadsheets for stock, a separate booking system, manual reports. Moving them onto one platform raised harder problems than putting screens on top of an API. Front desks in Nigeria lose internet often, and a guest arriving cannot wait for the connection to come back. Several people edit the same rooms, rates and stock at once. Owners need to limit what each staff member can see and do, and to confirm sensitive actions. And the backend kept evolving underneath the frontend, so the UI had to keep up without breaking.',

  metrics: [
    { value: '65',   label: 'Screens',               sub: 'Front desk to settings' },
    { value: '21',   label: 'Report pages',          sub: 'Date filters, CSV and print' },
    { value: '22',   label: 'Actions that work offline', sub: 'Queued and synced later' },
    { value: '176',  label: 'Commits by me',         sub: 'Of 381 in the project' },
  ],

  challenges: [
    {
      id: 'offline',
      title: 'Keeping the front desk working with no internet',
      problem:
        'When the connection dropped, staff could not check a guest in, take a booking or record a payment, and anything typed in was lost. For a hotel this is the worst possible moment to fail.',
      solution:
        'Built an offline layer on IndexedDB and a service worker. Pages and the data behind them are cached ahead of time by a background cache warmer, so the app opens and searches offline. Changes go into a write queue and show up immediately, with a "Pending sync" badge. When the connection returns the queue drains in order, then a sync step pulls the server\'s version of each record and reconciles it with what the user saw. Records created offline keep a permanent marker so staff know where they came from.',
      outcome: '22 kinds of action (guests, reservations, check-in and check-out, payments, rooms, rates, stock and more) now work offline. Tested end to end against the live API: offline create, reconnect, queue drains, UI matches the server.',
    },
    {
      id: 'stale-writes',
      title: 'Never overwriting someone else\'s work',
      problem:
        'Two staff editing the same room, rate plan or stock item meant the last save silently won. Separately, clicking outside a half-filled form closed it and threw the input away.',
      solution:
        'Wired the backend\'s stale-write guard: every edit sends the version the user last saw, a conflicting save comes back refused with the current record, and the user gets a clear "someone else updated this" message instead of a silent overwrite. Added an unsaved-changes guard to every form modal so an outside click or Escape asks before discarding.',
      outcome: 'No more silent overwrites on the seven most-edited record types, and 40 forms protected from accidental data loss.',
    },
    {
      id: 'permissions',
      title: 'Permissions down to single buttons',
      problem:
        'Owners needed far finer control than "can view this page". The first spec from the backend described 8 capabilities; testing against the live API showed 55 across 15 groups.',
      solution:
        'Rebuilt the role editor to load the capability list live from the API instead of a hard-coded copy, and gated actions like printing a purchase order or receiving goods on them. Sensitive actions by staff accounts (refunds, payments, expenses, purchase orders, receiving goods) ask for a staff PIN. Staff sign-in supports hotel geofencing, sending the device location and explaining clearly when someone is outside the allowed area.',
      outcome: 'Owners can grant exactly what each role needs; the role editor stays correct as the backend adds capabilities, with no frontend release needed.',
    },
    {
      id: 'wallet',
      title: 'Taking payments through the hotel\'s own wallet',
      problem:
        'Payments were recorded by hand with no link to real money. The payment provider\'s API was new and its documentation was incomplete.',
      solution:
        'Built the wallet: provisioning, sub-wallets with their own virtual bank accounts, live balances, manual credits and settlement, and payment links sent to guests for a reservation. Ran the whole flow live and typed each response from what the API really returned rather than the docs.',
      outcome: 'Working end to end on real accounts. Live testing caught a documentation error that would have blocked every virtual-account creation from the UI.',
    },
    {
      id: 'api-mismatches',
      title: 'Keeping up with a changing API',
      problem:
        'Backend responses changed shape after screens were built: fields renamed, objects flattened, arrays replaced with paginated wrappers. This caused silent failures in production.',
      solution:
        'Put a thin mapping step between each API response and the screen: every TanStack Query hook maps the raw shape to what the component expects. A backend change means updating one mapping, not the component.',
      outcome: 'Dozens of QA and production bugs closed, and backend changes no longer break the UI.',
    },
  ],

  learnings: [
    'Offline support is mostly about what happens when the connection comes back: ordering, conflicts and telling the user the truth about what has and hasn\'t synced.',
    'Test against the live API before trusting the docs. The wallet enum bug and the 55 real capabilities were both found that way.',
    'Small guards add up. An unsaved-changes prompt and a stale-write check prevent the bugs users remember most.',
    'Shared patterns compound: 21 report pages built from the same filter, table, export and print pieces stay consistent and quick to extend.',
  ],

  screenshots: [
    { id: 'overview', path: '/images/hms/chekka-overview.webp', caption: 'Owner overview: revenue, occupancy and booking channels across every branch' },
    { id: 'board', path: '/images/hms/chekka-board.webp', caption: 'Front-desk Board: arrivals, in-house guests, departures and balances, with refunds and actions in one place' },
    { id: 'offline', path: '/images/hms/chekka-offline.webp', caption: 'Working offline: the app keeps running from its cache and queues changes to sync later' },
    { id: 'assist', path: '/images/hms/chekka-assist.webp', caption: 'Chekka Assist: in-app help, with a person able to take over' },
    { id: 'roles', path: '/images/hms/chekka-roles.webp', caption: 'Role editor: page permissions plus fine-grained capabilities loaded live from the API' },
    { id: 'wallet', path: '/images/hms/chekka-wallet.webp', caption: 'Wallet: balances, sub-wallets with virtual accounts, payment links and payouts' },
    { id: 'financial', path: '/images/hms/chekka-financial-statement.webp', caption: 'Financial statement: monthly sales, purchases, expenses and net income' },
    { id: 'dark', path: '/images/hms/chekka-overview-dark.webp', caption: 'Dark mode' },
  ],
}
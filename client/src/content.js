// Everything the site says about you lives in this file.

/** 'stack' is the 3D glass, 'desk' the white sheet with your character, 'studio' the big type, 'sky' the illustrated day. */
export const theme = 'stack'

export const profile = {
  name: 'Badal Chand',
  role: 'Full-stack developer in Kathmandu',
  intro: 'I work as a backend developer at Straw Holdings, building shops, booking sites and admin panels for businesses in Nepal.',
  email: 'badalchand636@gmail.com',
  github: 'https://github.com/ChandBadal10',
  linkedin: 'https://www.linkedin.com/in/badal-chand-b50272305/',
  // To show a CV button, put the PDF in client/public and write its path here, e.g. '/Badal_Chand_CV.pdf'.
  cv: '',
  // Desk theme: put a photo of yourself in client/public and write its path here, e.g. '/me.jpg'.
  photo: '/me.jpg',
}

// Desk theme: how your character looks. Any CSS colour works.
export const look = {
  skin: '#c98a5e',
  hair: '#1d1a20',
  hoodie: '#14596b',
  glasses: false,
  beard: false,
}

export const facts = [
  { icon: 'study', text: 'BSc (Hons) Computer Science, Herald College Kathmandu, 2026' },
  { icon: 'work', text: 'Backend developer at Straw Holdings, after an internship at MetaTronix Solution' },
  { icon: 'build', text: 'Client work so far: a shoe shop, a hill retreat, a restaurant and a construction company' },
  { icon: 'speak', text: 'Speaks Nepali, English and Hindi' },
]
export const funFact = 'Badal means cloud, and Chand sounds like the word for moon. That is the logo.'

export const whatIDo = [
  { title: 'Front end', text: 'React and Next.js with TypeScript and Tailwind CSS: search pages, booking forms, and dashboards for owners and admins.' },
  { title: 'Back end', text: 'REST APIs in Express and NestJS, with sign-in, user roles, email and scheduled jobs, packed in Docker for the server.' },
  { title: 'Database', text: 'MongoDB with Mongoose and PostgreSQL with Prisma, from the first data model to the queries behind a dashboard.' },
]

export const about =
  'I like building the whole thing: the screen you tap, the API behind it and the database underneath. So far that has meant software that sells shoes, takes bookings, plans events and counts free seats.'

// Stack theme: the folding screen beside your photo. `projects` are ids from the lists below.
export const chapters = [
  {
    label: 'Now',
    title: 'Backend developer',
    where: 'Straw Holdings, since November 2026',
    text: 'I build client sites and the systems behind them: APIs, databases, admin panels and, for Carnival, the Docker setup that runs it.',
    projects: ['shikhar', 'lumora', 'carnival', 'shilakshya'],
  },
  {
    label: 'Before',
    title: 'Full-stack developer intern',
    where: 'MetaTronix Solution, March to October 2026',
    text: 'I took features of Stem Innovation Nepal from the API to the finished interface, and worked on the back end of Himanshi Biomedical. Everything went through code review.',
    projects: ['stem', 'himanshi'],
  },
  {
    label: 'Study',
    title: 'BSc (Hons) Computer Science',
    where: 'Herald College Kathmandu, 2023 to 2026',
    text: 'My final-year project was a booking site for sports venues and trainers. I speak Nepali, English and Hindi.',
    projects: ['venuego'],
  },
]

// Client projects from the job at Straw Holdings. Leave `link` empty while the code is private or not on GitHub yet.
// `live` adds a "Visit the site" button; leave it empty to hide the button.
export const workProjects = [
  {
    id: 'shikhar',
    name: 'Shikhar Shoes',
    line: 'The online shop of a shoe maker that has been in business in Nepal since 1995.',
    body: 'A team project. I built the franchise section from end to end: the page, the application form, the API behind it, the email alert and the list the staff work from, with tests. I also reworked the product pages so every colour shows its own photos, and the home page and navigation. Teammates built the payments and the link to the stock system.',
    stack: ['Next.js', 'TypeScript', 'Django REST', 'PostgreSQL', 'Redis', 'Docker'],
    uses: ['React', 'Tailwind CSS'],
    link: '',
    live: 'https://shikharshoe.com/',
    screens: [
      { src: '/work/shikhar-franchise.webp', caption: 'The franchise page' },
      { src: '/work/shikhar-shop.webp', caption: 'Filter by size and price' },
      { src: '/work/shikhar-shoe.webp', caption: 'A shoe, its colours and sizes' },
    ],
  },
  {
    id: 'lumora',
    name: 'Lumora Bhedetar',
    line: 'The website of a nature retreat in the hills of eastern Nepal.',
    body: 'A team project. I split the Express back end into clear modules, added admin accounts and visitor statistics that need no cookies, redesigned the admin panel and gave it its own address, and rebuilt the public pages with Tailwind CSS. A teammate set up the server.',
    stack: ['Next.js', 'Express', 'SQLite', 'Tailwind CSS', 'Docker', 'Cloudflare'],
    uses: ['React', 'Node.js'],
    link: '',
    live: 'https://lumoraplaces.com/',
    screens: [
      { src: '/work/lumora-home.webp', caption: 'The home page' },
      { src: '/work/lumora-rooms.webp', caption: 'The rooms' },
      { src: '/work/lumora-experiences.webp', caption: 'Things to do there' },
    ],
  },
  {
    id: 'carnival',
    name: 'Carnival Restro & Meetings',
    line: 'A restaurant and event venue in Kathmandu, from the menu to the party enquiry.',
    body: 'I built the site, the API and the admin panel. Guests search the menu by category and diet, and send an enquiry for a wedding or a meeting that is emailed to them and to the venue. It is packed as four Docker containers with automatic HTTPS and nightly backups, ready for a server but not online yet.',
    stack: ['Next.js', 'Express', 'PostgreSQL', 'Prisma', 'Docker'],
    uses: ['React', 'Node.js', 'Tailwind CSS', 'JWT'],
    link: '',
    live: '',
    screens: [
      { src: '/work/carnival-home.webp', caption: 'The home page' },
      { src: '/work/carnival-menu.webp', caption: 'Search the menu by category or diet' },
      { src: '/work/carnival-events.webp', caption: 'Pick an occasion and enquire' },
    ],
  },
  {
    id: 'shilakshya',
    name: 'Shilakshya Griha Nirman',
    line: 'The website and admin panel of a construction company in Kathmandu.',
    body: 'I wrote all of the code, and the look follows the site the company already had. Behind the pages are about 145 API routes and 24 tables: projects, services, blog, gallery and team, plus leads, visitor statistics and search settings. Sign-in uses refresh tokens that change on every use, and a one-time code resets the password.',
    stack: ['Next.js', 'TypeScript', 'Express', 'PostgreSQL', 'Prisma', 'JWT'],
    uses: ['React', 'Node.js', 'Tailwind CSS'],
    link: 'https://github.com/badalchand2026/Shilakshya',
    live: '',
    screens: [
      { src: '/work/shilakshya-home.webp', caption: 'The home page' },
      { src: '/work/shilakshya-services.webp', caption: 'Services, sorted by stage' },
      { src: '/work/shilakshya-about.webp', caption: 'About the company' },
    ],
  },
]

// Team projects from the internship. The text covers your part only.
// `live` adds a "Visit the site" button; leave it empty to hide the button.
export const internshipProjects = [
  {
    id: 'stem',
    name: 'Stem Innovation Nepal',
    line: 'Robotics and electronics labs that a school can order as one package.',
    body: 'I was the main developer in a small team. I built the lab catalogue from the database to the screen: categories, single items with stock and price, and complete labs ordered through WhatsApp. The gallery, the contact form, the admin sign-in and the stock charts are mine too. A teammate built the blog.',
    stack: ['Next.js', 'NestJS', 'TypeScript', 'MongoDB', 'Tailwind CSS', 'ImageKit'],
    link: 'https://github.com/MetaTronix-Solution/Stem-Innovation-Nepal',
    live: '',
    screens: [
      { src: '/work/stem-labs.webp', caption: 'Browse and sort the labs' },
      { src: '/work/stem-lab.webp', caption: 'A lab, its price and what it saves' },
      { src: '/work/stem-analytics.webp', caption: 'Stock and prices for the admin' },
      { src: '/work/stem-items.webp', caption: 'Manage the items' },
    ],
  },
  {
    id: 'himanshi',
    name: 'Himanshi Biomedical',
    line: 'The API behind the website of a sleep and breathing equipment supplier.',
    body: 'I worked on the back end: the product catalogue with its image uploads, admin sign-in with refresh tokens, and about half of the blog API. A teammate built the interface you see here.',
    stack: ['NestJS', 'TypeScript', 'MongoDB', 'JWT', 'ImageKit'],
    link: 'https://github.com/MetaTronix-Solution/Health-Care',
    live: 'https://himanshi-biomedical-solution.vercel.app/',
    screens: [{ src: '/work/himanshi-home.webp', caption: 'The public site' }],
  },
]

// `screens` are files in client/public/work. `uses` fills the skills table in the studio theme.
// `scene`, `color` and `ink` belong to the sky theme.
export const projects = [
  {
    id: 'venuego',
    name: 'VenueGo',
    line: 'Book a futsal court, a cricket net or a trainer by the hour.',
    body: 'My final-year project. Owners list venues and trainers, an admin approves each one before it goes live, players check out with eSewa (test mode), and a scheduled job emails a reminder before the game.',
    stack: ['React', 'Node', 'Express', 'MongoDB', 'JWT', 'Google sign-in'],
    link: 'https://github.com/ChandBadal10/VenueGo',
    screens: [
      { src: '/work/venuego-home.webp', caption: 'Search by sport or place' },
      { src: '/work/venuego-venues.webp', caption: 'Browse venues and prices' },
      { src: '/work/venuego-detail.webp', caption: 'Pick a date and a free slot' },
      { src: '/work/venuego-owner.webp', caption: 'Owners follow bookings and income' },
    ],
    uses: ['React', 'Tailwind CSS', 'Express', 'MongoDB', 'JWT', 'Email'],
    scene: 'court',
    color: '#0c7a4d',
    ink: 'light',
  },
  {
    id: 'restaurants',
    name: 'QuickDine',
    line: 'One site, many restaurants, no double-booked tables.',
    body: 'A multi-restaurant booking site. Diners pick a place, a time and a party size. Before confirming, the server counts the seats already taken in that slot. Owners manage their own restaurant and an admin approves new ones.',
    stack: ['TypeScript', 'React', 'Express', 'MongoDB', 'Cloudinary'],
    link: 'https://github.com/ChandBadal10/Multi_Restaurant_Booking_Platform',
    screens: [
      { src: '/work/restaurants-home.webp', caption: 'Search by cuisine, place, date and party size' },
      { src: '/work/restaurants-search.webp', caption: 'Filter by cuisine and price' },
    ],
    uses: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'MongoDB', 'JWT'],
    scene: 'tables',
    color: '#c8203a',
    ink: 'light',
  },
  {
    id: 'hospital',
    name: 'Hospital management',
    line: 'The API behind a hospital, from front desk to pharmacy.',
    body: 'A 65-endpoint API covering patients, doctors, appointments, lab orders, prescriptions and medical records. Every record can be deleted and brought back, and seven roles are defined, from receptionist to pharmacist. The interface covers sign-in so far.',
    stack: ['Next.js', 'NestJS', 'TypeScript', 'MongoDB', 'Swagger'],
    link: 'https://github.com/ChandBadal10/Hospital-Management-System',
    uses: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'NestJS', 'MongoDB', 'JWT', 'Swagger', 'Email'],
    scene: 'record',
    color: '#bfe9e4',
    ink: 'dark',
  },
  {
    id: 'saas',
    name: 'SaaS accounts',
    line: 'The sign-in layer every product needs before it can be a product.',
    body: 'Short-lived access tokens, refresh tokens, email verification, password reset by one-time code, and admin and user roles. Deactivate an account and its refresh tokens stop working too.',
    stack: ['NestJS', 'Prisma', 'PostgreSQL', 'Next.js', 'JWT'],
    link: 'https://github.com/ChandBadal10/SAAS',
    screens: [
      { src: '/work/saas-admin.webp', caption: 'Admins switch accounts on and off' },
      { src: '/work/saas-login.webp', caption: 'Sign in' },
    ],
    uses: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'NestJS', 'PostgreSQL', 'Prisma', 'JWT', 'Swagger', 'Email'],
    scene: 'tokens',
    color: '#2b2fd0',
    ink: 'light',
  },
  {
    id: 'mero-event',
    name: 'Mero Event',
    line: 'Send one request, compare the bids, book the vendor.',
    body: 'A marketplace for event vendors, started in November 2026. The full data model is in place, from request to itemised bid to booking and payment, and sign-in works. The rest is being built.',
    stack: ['Next.js', 'NestJS', 'Prisma', 'PostgreSQL', 'TypeScript'],
    link: 'https://github.com/ChandBadal10/Mero-Event',
    uses: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'NestJS', 'PostgreSQL', 'Prisma', 'JWT'],
    scene: 'garland',
    color: '#ffb400',
    ink: 'dark',
  },
]

export const trail = [
  {
    when: 'July 2021',
    title: '+2 Science',
    where: 'BridgeWater International Secondary School, Kathmandu',
    text: 'Two years of science, finished in June 2023.',
  },
  {
    when: 'December 2023',
    title: 'BSc (Hons) Computer Science',
    where: 'Herald College Kathmandu',
    text: 'The degree starts here, and so does most of what follows.',
  },
  {
    when: 'November 2025',
    title: 'VenueGo begins',
    where: 'Final-year project',
    text: 'The first large codebase: players, owners, trainers, admins and eSewa checkout.',
  },
  {
    when: 'March 2026',
    title: 'Full-stack developer intern',
    where: 'MetaTronix Solution',
    text: 'Two team projects: Stem Innovation Nepal, from the API to the interface, and the back end of Himanshi Biomedical. All of it through branches, reviews and pull requests.',
  },
  {
    when: 'June 2026',
    title: 'Graduated',
    where: 'Herald College Kathmandu',
    text: 'After it, QuickDine, hospital software and sign-in systems of my own, mostly in TypeScript.',
  },
  {
    when: 'November 2026',
    title: 'Backend developer',
    where: 'Straw Holdings',
    text: 'Four client projects so far: Shikhar Shoes, Lumora Bhedetar, Shilakshya and Carnival Restro & Meetings.',
  },
]

// The jobs and studies on the resume page, and the studio theme's chart. Leave `end` empty for something still going on.
export const timeline = [
  { what: '+2 Science', where: 'BridgeWater International Secondary School', kind: 'study', start: '2021-07', end: '2023-06' },
  { what: 'BSc (Hons) Computer Science', where: 'Herald College Kathmandu', kind: 'study', start: '2023-12', end: '2026-06' },
  { what: 'VenueGo', where: 'Final-year project', kind: 'project', start: '2025-11', end: '2026-05' },
  { what: 'Full-stack developer intern', where: 'MetaTronix Solution', kind: 'work', start: '2026-03', end: '2026-10' },
  { what: 'QuickDine, Hospital, SaaS, Mero Event', where: 'Own projects', kind: 'project', start: '2026-07', end: '2026-11' },
  { what: 'Backend developer', where: 'Straw Holdings', kind: 'work', start: '2026-11', end: '' },
]

export const job =
  'At Straw Holdings I build client sites and the systems behind them: APIs, databases, admin panels and, for Carnival, the Docker setup that runs it.'

export const internship =
  'At MetaTronix I worked on two team projects: Stem Innovation Nepal, where I took features from the API to the finished interface, and the back end of Himanshi Biomedical. Everything went through branches, code review and pull requests.'

export const alsoUsed = ['JavaScript', 'Svelte', 'C', 'MySQL', 'Firebase', 'Git', 'GitHub', 'Docker', 'Cloudflare', 'Postman', 'Jira']

// Sky theme only, from here down.
export const kiteGroups = {
  front: { label: 'Front end', color: '#d3163a', second: '#ffffff', ink: '#ffffff' },
  back: { label: 'Back end', color: '#1c2a9c', second: '#ffc21a', ink: '#ffffff' },
  data: { label: 'Data', color: '#ffc21a', second: '#d3163a', ink: '#1a1a4b' },
  tools: { label: 'Tools', color: '#ffffff', second: '#1c2a9c', ink: '#1a1a4b' },
}

export const kites = [
  ['React', 'front'], ['Node.js', 'back'], ['MongoDB', 'data'], ['Next.js', 'front'], ['Express', 'back'], ['Git', 'tools'],
  ['TypeScript', 'front'], ['NestJS', 'back'], ['PostgreSQL', 'data'], ['Tailwind', 'front'], ['JWT', 'back'], ['Postman', 'tools'],
  ['JavaScript', 'front'], ['Prisma', 'data'], ['Firebase', 'tools'], ['Svelte', 'front'], ['MySQL', 'data'], ['Jira', 'tools'],
].map(([name, group]) => ({ name, group }))

# Badal Chand, portfolio

A MERN portfolio (MongoDB, Express 5, React 19, Node) with GSAP and Lenis for motion. It comes with four designs:

- **stack** (the default): your name with the projects circling it in 3D, as sheets of glass a visitor can turn and press. Further down every project
  opens into three sheets, for its screen, its API and its database. Drawn with WebGL (`ogl`). Without WebGL, or for people who
  asked for less motion, the projects are a plain list.
- **desk**: a white sheet with your character, a desk that builds itself as you scroll, dark mode,
  and separate Works, Resume and Code pages. The resume prints to one A4 page.
- **studio**: white, typographic, with real screens of the projects. The letters of the name
  squeeze together to open a window onto each one.
- **sky**: an illustrated day over Kathmandu, from a moonlit night to dusk, drawn with a WebGL shader.

To switch, change `theme` at the top of `client/src/content.js`. To preview another one without changing
anything, add `?theme=stack`, `?theme=desk`, `?theme=studio` or `?theme=sky` to the address. Visitors only download the design they see.

## Run it

You need Node 22 or newer. MongoDB on `localhost:27017` is used if it is running.

```bash
npm run setup   # installs the root, client and server packages
npm run dev     # site on http://localhost:5173, API on http://localhost:5080
```

`npm test` runs the API tests against a separate database, `badal_portfolio_test`, and drops it afterwards.

## Change what it says

| What | Where |
| --- | --- |
| Name, intro, links, projects, dates, skills | `client/src/content.js` |
| Which projects the stack design shows, and their order | `all` in `client/src/themes/stack/parts.jsx` |
| The routes and data on the glass sheets | `client/src/data/layers.js` |
| Stack colours | Top of `client/src/themes/stack/stack.css` |
| Your photo (stack and desk) | Put it in `client/public`, then set `profile.photo` in `content.js` |
| Your character's skin, hair, hoodie, glasses and beard (desk) | `look` in `content.js` |
| Desk colours, light and dark | Top of `client/src/themes/desk/desk.css` |
| Tech logos (stack and desk) | `client/src/lib/tech.js` |
| Client and internship projects (stack and desk) | `workProjects` and `internshipProjects` in `content.js`; fill in `live` or `link` to show a button for the site or the code |
| Screens of the projects | `client/public/work` (1800 × 1125), listed under `screens` in `content.js`. Phones get their own picture with the same name in `work/phone`: the page as a phone shows it (390 wide, saved as 1080 × 1350). The first screen also stands in the 3D scene and needs two more copies: `work/small` (1040 × 650) for computers, and `work/close` (a window about 900 wide, saved as 1200 × 750) for phones, so its text stays readable |
| CV button | Put a PDF in `client/public`, then set `profile.cv` in `content.js` |
| Studio colours and type | `client/src/themes/studio/studio.css` |
| Hospital endpoints, Mero Event data model | `client/src/data/hospital.js`, `client/src/data/mero-event.js` |
| Sky illustrations and colours | `client/src/themes/sky/scenes`, `client/src/themes/sky/lib/phases.js` |

Shikhar and Lumora are photographed from their live sites, Carnival and Shilakshya from a copy on a computer. The other screens show sample data, not real customers.

The code list (stack, desk and studio) and the mountains (sky) come from your public GitHub repos. The server refreshes them once a day. If the API is
down, the page falls back to `client/src/data/repos.json`.

The site supports browsers from about 2021 on (`build.target` in `client/vite.config.js`). If its code does not load, visitors see the plain
name, intro and links written in `client/index.html`, so keep those in step with `content.js`.

## Messages and lamps

Lamps are part of the sky design only. Both are stored in MongoDB. You read and approve them from the terminal, so the site has no admin login to protect.

```bash
npm run admin messages            # read contact messages
npm run admin lamps               # list visitor lamps and their ids
npm run admin approve <id>        # show one lamp to everyone, or use "all"
npm run admin remove <id>
```

Each contact message is also emailed to you once the SMTP lines in `server/.env` are filled in (copy `server/.env.example`).
Without a database the email is the only copy, and the form tells the visitor if it could not be sent.

## Put it online

### Vercel

`vercel.json` holds the settings: Vercel serves the built client and runs the Express API as one function (`api/index.js`).

The project is `badalchand` in `chandbadal10s-projects`. To publish a change:

```bash
vercel login           # only when the CLI asks for it
vercel deploy --prod
```

Its settings are under Settings, Environment Variables, or `vercel env ls`:

| Variable | Needed |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SENDER_EMAIL`, `ADMIN_NOTIFICATION_EMAIL` | Yes, for the contact form |
| `MONGODB_URI` | Optional. A MongoDB Atlas address keeps the messages and shares the hourly limits between copies of the API. The sky theme's lamps need it |
| `SITE_HOST` | `www.badalchand.com.np`, used for the link preview image and the sitemap |
| `GITHUB_TOKEN` | Optional. Without it GitHub may refuse the daily refresh, and the page shows the bundled repo list |

The domain's DNS records are in Cloudflare. Keep them on "DNS only" (grey cloud), so Vercel can issue the certificate and
the hourly limits see real visitor addresses. `vercel domains verify www.badalchand.com.np` checks them. The site is on `www`; the address without `www` redirects to it.

### Any Node host

Express also serves the built client, so one Node service is enough (Render, Railway or a VPS):

- Build: `npm run setup && npm run build`
- Start: `npm start`
- Set the variables above and `TRUST_PROXY=1`. Set `SITE_HOST=your-domain.com` for the build.

To host the client separately, build it with `VITE_API_URL=https://your-api` and set `CLIENT_ORIGIN` on the server.
The static host then has to answer `/works`, `/resume` and `/code` with `index.html`.

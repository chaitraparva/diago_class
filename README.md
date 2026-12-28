# Diago Academy

A website for learning about financial markets, with three formats: **live training**, **recorded courses** (sold on their own or as bundles) and **the Diago Podcast**, a Netflix-style video series. Ad slots are built in for ad revenue.

It's built with React and Vite, runs entirely in the browser, and deploys on Vercel. Every page uses dummy data and dummy videos for now, and all of it is set up so a real database can be plugged in later.

---

## Run it locally

```bash
npm install
npm run dev
```
Then open http://localhost:5173.

## Deploy to Vercel
1. Push this folder to GitHub. `node_modules` and `dist` are already in `.gitignore`.
2. On vercel.com, choose **Add New → Project**, import the repo and click **Deploy**. Vercel detects Vite automatically.
3. Once the domain is bought, add it under **Project → Settings → Domains**.

`vercel.json` already sends every page URL to the app, so links like `/courses/...` and `/podcast/...` work on refresh.

---

## What's inside

| Page | URL | What it does |
|---|---|---|
| Home | `/` | Video hero, three ways to learn, featured courses, bundles, podcast, live calendar, mentors, FAQ |
| Courses | `/courses` | Filter by Live / Recorded / Bundles, level and topic, plus search. Hovering a course plays a preview |
| Course detail | `/courses/:id` | Trailer, outcomes, full curriculum (modules → lessons), mentor, enrol |
| Lesson player | `/learn/:course/:lesson` | Video lessons, lesson sidebar, progress tracking, mark complete, next and previous. Lesson 1 is a free preview |
| Checkout | `/checkout/course/:id` · `/checkout/bundle/:id` | Payment method, GST, demo coupon `DIAGO10`, then the enrolment success page |
| Live | `/live` · `/live/:id` | Schedule, seats left, reserve a seat, past recordings |
| Podcast | `/podcast` · `/podcast/:id` | Netflix-style rows, episode player with a pre-roll ad, up next, save to list |
| Sign up | `/signup` | Email → 6-digit OTP → name and password |
| Log in / reset | `/login` · `/forgot-password` | Log in, or reset the password by OTP |
| My learning | `/dashboard` | Courses and progress, live seats, saved episodes, orders, profile |
| About · Contact · Legal | `/about` `/contact` `/privacy` `/terms` `/disclaimer` | Contact form (with an "Advertise with us" option) and draft legal pages |

## Project structure
```
public/
  media/videos/    dummy MP4s: 8 lessons, 4 podcast clips, ad pre-roll, trailer, hero loop
  media/posters/   matching JPG thumbnails
  ads.txt          AdSense verification file (fill in after approval)
src/
  data/            ← ALL DUMMY DATA (courses, bundles, live sessions, podcast, mentors, ads, FAQ)
  services/api.js  ← THE ONLY FILE THAT READS/WRITES DATA. Swap this for real DB calls.
  components/      Layout, cards, VideoPlayer (with ads), Ads (AdSense)
  pages/           one file per page
  styles.css       the whole design system
database/
  schema.sql       ready-to-run tables (PostgreSQL / MySQL compatible)
  DATABASE.md      how to connect the database
```

## Editing content
- **Courses, lessons and prices:** `src/data/courses.json`. Each lesson has a `videoUrl`.
- **Bundles:** `src/data/bundles.json`
- **Live sessions:** `src/data/live-sessions.json`. Add a `meetingUrl` (Zoom, Google Meet or YouTube Live) or a `recordingUrl`.
- **Podcast episodes:** `src/data/podcast.json`
- **FAQ, testimonials and contact details:** `src/data/site.json`
- **Real videos:** replace the files in `public/media/videos/`, or point `videoUrl` at a video host such as Bunny Stream, Mux, Cloudflare Stream or Vimeo.

## What's demo-only right now
| Feature | Now | For production |
|---|---|---|
| OTP | Shown on screen | Send by email from a backend (Resend, SendGrid, AWS SES) |
| Accounts and progress | Saved in the browser (localStorage) | Database, see `database/DATABASE.md` |
| Payment | Simulated | Razorpay or Stripe in `api.js → checkout()` |
| Ads | Styled placeholders and a dummy video ad | AdSense and Google Ad Manager, see below |

---

## Connecting ads

There are two kinds of ads.

### 1. Banner and in-feed ads (Google AdSense)
Placements are already in the design: leaderboards on home, live, podcast, episode and dashboard pages; 300×250 sidebar boxes; and "Sponsored" cards between course cards.

1. Deploy the site on its real domain and apply at **adsense.google.com**. The site needs real content and privacy/terms pages, which are included as drafts.
2. After approval, create **ad units** in AdSense: one *Display* (leaderboard), one *Display* (square, for the sidebar) and one *In-feed*.
3. Copy `.env.example` to `.env.local` and add your IDs. In Vercel, add the same values under **Settings → Environment Variables**:
   ```
   VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
   VITE_ADSENSE_SLOT_LEADERBOARD=1234567890
   VITE_ADSENSE_SLOT_SIDEBAR=1234567890
   VITE_ADSENSE_SLOT_INFEED=1234567890
   ```
4. Paste the line AdSense gives you into `public/ads.txt`.

As soon as `VITE_ADSENSE_CLIENT` is set, the placeholders become real ads. The code already handles the usual problem with single-page React apps: each ad reloads when the visitor moves to a new page. Empty ad slots hide themselves.

### 2. Video pre-roll ads (before podcast episodes)
Google shut down the old "AdSense for Video" product on 31 May 2026, so video ads now go through **Google Ad Manager** using Google's **IMA SDK**. The player in `src/components/VideoPlayer.jsx` already supports it:

1. Create a Google Ad Manager account, set up a video ad unit and copy its **VAST ad tag URL**.
2. Add it as an environment variable: `VITE_IMA_AD_TAG=https://pubads.g.doubleclick.net/gampad/ads?...`
3. Redeploy. The episode player will then load real pre-roll ads.

To test before you have an account, use Google's sample tag, which is in the comment at the top of `VideoPlayer.jsx`.

### 3. Direct sponsors (no Google)
To sell ad space directly, put the sponsor's creative in `src/data/ads.json`: the pre-roll video, the native card text and links. The **Contact → Advertise with us** form collects sponsor enquiries.

---

*Educational disclaimer: content is for education only and is not investment advice. Prices, dates, mentors, testimonials and episodes are placeholders until they're confirmed.*


## Admin console

Open **/admin/login** (also linked as "Staff login" in the footer).

Demo login: `admin@diagoacademy.com` / `Diago@Admin2026`. Change it by setting `VITE_ADMIN_EMAIL` and `VITE_ADMIN_PASSWORD` in Vercel → Settings → Environment Variables, then redeploy.

| Section | What you can do |
|---|---|
| Overview | Revenue, orders, learners, seats booked, latest orders and enquiries |
| Courses | Add / edit / hide / delete courses, edit modules and lessons, mark free previews |
| Bundles | Pick courses for a bundle (MRP is calculated), set price, mark featured |
| Live sessions | Schedule sessions, seats, meeting link, recording link, restrict to a course |
| Podcast | Add / edit episodes, rename seasons |
| Mentors | Add / edit mentors |
| Learners / Orders | View, search, export CSV, remove a learner |
| Enquiries | Contact-form messages, reply by email |
| Ads | Shows if AdSense / Ad Manager are connected; edit the sponsor pre-roll and sponsored cards |
| Settings | Change admin password, export all data as JSON, reset catalogue |

**Important — demo only.** Because the site has no backend yet, the admin login is checked in the browser and edits are saved in that browser's localStorage. Visitors will not see your edits, and the password ships inside the JS bundle. When the database is connected:
1. Add a `role` column to `users` (`'learner' | 'admin'`) and check admin login on the server.
2. Make the `admin*` functions in `src/services/api.js` call your API, and protect those API routes so only admins can use them.

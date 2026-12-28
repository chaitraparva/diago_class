# Connecting a database

Every page gets its data from **`src/services/api.js`** and from nowhere else. Right now those functions read the JSON files in `src/data/` and store user data in the browser.

To go live with a database:

1. **Create the tables** from `schema.sql`. It's PostgreSQL, and works on MySQL with small changes.
2. **Load the dummy data.** Each JSON file in `src/data/` maps one-to-one onto a table (see below).
3. **Add a small API.** Because the site is frontend-only, the database needs something in front of it that the browser can call. A few options that still deploy on Vercel:
   - **Vercel serverless functions:** add an `/api` folder to this project (`api/courses.js` and so on). This needs no separate server.
   - **Firebase** (Auth + Firestore), or **Appwrite**, **PocketBase** or **MongoDB Atlas Data API**. These are called directly from the browser.
4. **Rewrite each function in `api.js`** to call that API, keeping the same names and return shapes. For example:
   ```js
   export async function getCourses(filters = {}) {
     const qs = new URLSearchParams(filters)
     const res = await fetch(`${import.meta.env.VITE_API_URL}/courses?${qs}`)
     return res.json()
   }
   ```
   No page or component needs to change.

## Which function goes to which table

| api.js function | Table(s) |
|---|---|
| `getCourses`, `getCourse` | `courses`, `modules`, `lessons` |
| `getBundles`, `getBundle` | `bundles`, `bundle_courses` |
| `getMentors` | `mentors` |
| `getLiveSessions`, `getLiveSession` | `live_sessions` |
| `getSeasons`, `getEpisode` | `podcast_seasons`, `podcast_episodes` |
| `requestOtp`, `verifyOtp` | `otp_codes` (server only, emailed, never sent to the browser) |
| `createAccount`, `login`, `resetPassword`, `updateProfile` | `users` |
| `checkout`, `getOrders` | `orders` (create after the Razorpay/Stripe webhook confirms payment) |
| `getEnrolments`, `isEnrolled` | `enrolments` |
| `getProgress`, `markLesson`, `setLastLesson` | `lesson_progress` |
| `toggleLiveRegistration` | `live_registrations` |
| `toggleSavedEpisode` | `saved_episodes` |
| `submitEnquiry` | `enquiries` |
| `getAds` | `ad_campaigns` (only for direct sponsors) |

## Security checklist for production
- Hash passwords on the server (bcrypt or argon2), never in the browser.
- Generate OTPs on the server, email them, expire them after 10 minutes and limit attempts.
- Check enrolment on the server before handing out lesson video URLs. Use signed URLs from your video host.
- Mark orders as paid only from the payment gateway's webhook.

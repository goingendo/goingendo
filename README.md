# goingendo

Going Endo LLC landing page: AI Briefings, Workshops and Sprints.

Plain HTML, CSS and JavaScript, no build step. Deploys on Vercel from `main`.

- `index.html`: landing page with the `#book-briefing` intake form
- `privacy.html`: privacy policy
- `css/`: `tokens` (palette and type), `base`, `layout`, `sections`, `form`
- `js/nav.js`: mobile menu
- `js/form.js`: validation and submit. Requests are saved to Supabase (`briefing_requests`, insert only) and emailed through Formspree form `xjyykvle`
- Analytics: Google tag `G-PE0M7C7KN4`

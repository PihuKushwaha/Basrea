# Basera — Real Estate Marketplace (Indore)

Website for rentals, sale/purchase, plots and new projects, with owner self-listing,
admin approval, enquiries and private calling. Built from the client's business blueprint.

**Stack:** React (Vite) + Tailwind CSS + Firebase (Auth, Firestore, Storage). Deploy on Vercel or Firebase Hosting.

> Brand name "Basera" is a placeholder. Change it in `src/config/site.js` (name, email, localities).

---

## 1. Run it (demo mode — no setup needed)

```bash
npm install
npm run dev
```

Without Firebase keys the site runs in **demo mode**: sample data lives in your browser only.

| Login | Email | Password |
|---|---|---|
| Admin | admin@demo.com | admin123 |
| Owner | owner@demo.com | owner123 |
| Builder | builder@demo.com | builder123 |

"Reset demo" in the top banner restores sample data.

## 2. Connect Firebase (real data)

1. Create a project at console.firebase.google.com (**client's / family adult's Google account** should own it and the billing).
2. Enable **Authentication → Email/Password**.
3. Create **Firestore Database** (region `asia-south1` Mumbai) and **Storage**.
4. Project settings → Your apps → Web app → copy config into `.env` (copy from `.env.example`).
5. Deploy security rules:
   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use --add        # choose the project
   firebase deploy --only firestore:rules,storage
   ```
6. Make the first admin: sign up on the website normally, then in Firestore → `users/{your uid}` change `role` to `admin`.

Spark (free) plan is enough until masked calling is added.

## 3. Deploy

**Vercel:** import the GitHub repo, add the same `VITE_FIREBASE_*` env variables, deploy. (`vercel.json` handles page routes.)
**or Firebase Hosting:** `npm run build && firebase deploy --only hosting`.

Add your domain under Firebase → Authentication → Settings → **Authorized domains**.

---

## What's built (blueprint mapping)

| Blueprint section | Status |
|---|---|
| 2. Rent / Sale / Plots / New Projects sections | ✅ |
| 3. Advanced filters (type-aware: plot filters only for plots, BHK only for homes) | ✅ (map search → Phase 3) |
| 4. Detailed listing page (3 area fields separate, price & charges, unit vs society amenities, photos with labels, floor plan, brochure, map) | ✅ |
| 5. Owner self-listing (6-step form, admin review, edit → re-review, mark rented/sold, request removal) | ✅ |
| 6. Owner / Dealer / Builder / Admin accounts with separate permissions | ✅ (enforced in `firestore.rules`) |
| 7. Masked calling | ⚙️ UI + call requests + admin log ready; provider integration → `functions/README.md` |
| 8. New projects (RERA number, "developer-provided" possession, RERA checked flag) | ✅ |
| 9. Admin dashboard (overview, pending, listings, projects, enquiries with status/notes, calls, users, CSV export, 50-listing target bar) | ✅ |
| 10. Rental management packages page with maintenance exclusion | ✅ |
| 12. Security (role rules, honeypot + rate limit on forms, private phone numbers, image compression, no ID docs collected) | ✅ basic — review before launch |
| 17. Policies (Verified meaning, privacy, terms) | ✅ draft — needs professional review |

## Project structure

```
src/
  config/site.js        brand, localities
  config/property.js    all property fields, types, amenities, labels
  lib/api.js            ALL data functions (Firebase + demo mode)
  lib/filters.js        search filter logic
  lib/seed.js           sample data (demo mode only)
  components/           Layout, cards, contact forms, UI helpers
  pages/                Home, Search, PropertyDetail, Projects, Services, Policies
  pages/account/        Login/Signup, Dashboard, PostProperty, PostProject
  pages/admin/Admin.jsx admin panel
firestore.rules, storage.rules
functions/README.md     masked calling integration guide
```

## Next (Phase 3–5)

- Map-based search, featured/paid listings, builder promotion
- Masked calling via Exotel/Knowlarity (Blaze plan + Cloud Function)
- Email/SMS alerts to admin on new listings & enquiries
- Server-side rate limiting / reCAPTCHA (Firebase App Check)
- Legal review of policies, real brand + domain

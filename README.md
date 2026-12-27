# SocialPost Frontend

React.js (Vite) frontend for the **3W – Full Stack Internship Assignment (Task 1: Mini Social Post Application)**, built with a **Modular Monolith** feature structure and **Basic CSS** (no TailwindCSS).

## Features
- Signup & login with JWT authentication and session persistence
- Create posts with text, image (with live preview & validation), or both
- Public feed with server-side pagination ("Load More" + deduplication)
- Feed filter tabs (`All Posts`, `Most Liked`, `My Posts`) and debounced search
- Instant optimistic Like toggle & Likes modal (showing usernames who liked)
- Expandable comments section with add & delete own comment
- Edit & delete own posts inline
- Full-screen image lightbox viewer
- Dark / Light theme toggle persisted in `localStorage`
- Responsive layout with TaskPlanet-inspired mobile bottom navigation

## Setup
1. Copy `.env.example` to `.env` and set `VITE_API_URL` (default `http://localhost:5000`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Deployment (Vercel / Netlify)
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=<your-render-backend-url>`
- `vercel.json` is included for SPA route rewrites (`/login`, `/signup`).

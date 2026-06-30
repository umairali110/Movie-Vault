# 🎬 MovieVault

A full-stack, Netflix-style movie streaming platform where users can discover trending, popular, top-rated, and upcoming movies, search titles, watch trailers, view cast details, and manage their own profile — all backed by real-time data from TMDB.

---

## Overview

MovieVault is a complete movie discovery and streaming-style web app built to demonstrate real-world full-stack architecture: a Next.js frontend communicating with a secured NestJS API, JWT-based authentication, file uploads, and a third-party API integration — all wrapped in a polished, theme-aware UI.

---

## Tech Stack

**Frontend**
- Next.js (App Router) + TypeScript
- Tailwind CSS v4 — theme-aware (light/dark) via CSS variables
- React Hook Form + Zod — form handling and validation
- Axios — API client with auth interceptors

**Backend**
- NestJS + TypeORM
- PostgreSQL
- JWT (`passport-jwt`) for stateless authentication
- `bcrypt` for password hashing
- Multer — avatar/file uploads

**External API**
- TMDB (The Movie Database) — all movie data is fetched server-side, keeping the API key private and never exposed to the client

---

## Key Features

### Movie Discovery
- Browse by category: Trending, Popular, Top Rated, Upcoming, Now Playing
- Search movies by title with pagination
- Genre filtering on the homepage
- Full movie detail page — backdrop, poster, rating, genres, overview, trailer (YouTube modal), cast list, and similar movies

### Authentication & Account Management
- Register, login, and logout with JWT-based stateless auth
- Secure password hashing with bcrypt
- **Profile management** — update display name and upload a profile picture
- **Change password** — old password verification, new password confirmation, and protection against reusing the same password
- Toast notification system for real-time feedback (login success, registration success, validation errors) instead of intrusive browser alerts

### Personalization
- Save and manage a personal favorites list (requires login)
- Heart-toggle on every movie card, synced with the backend
- Light/dark theme toggle, persisted across sessions and applied site-wide via CSS variables

### UX Details
- Responsive navbar with mobile hamburger menu, notification dropdown, and profile dropdown
- Loading skeletons and graceful error states throughout
- Global API response wrapper for predictable, consistent data shapes across the frontend

---

## Architecture Highlights

- **Security-first API design** — the TMDB API key never touches the client; every external request is proxied through the NestJS backend.
- **Global response interceptor** — every backend response is wrapped in a consistent `{ success, data }` shape, simplifying frontend error handling.
- **Stateless auth** — JWT issued on login, attached automatically to every request via an Axios interceptor, with protected routes guarded server-side.
- **File upload handling** — avatar uploads validated by MIME type and size, served as static assets from the backend.
- **Theme system** — a single CSS variable layer (`bg-background`, `text-foreground`, `bg-card`, etc.) drives the entire UI's light/dark appearance, with zero hardcoded colors.

---

## Folder Structure

```
movieweb-frontend/src/app/
├── components/      Navbar, MovieCard, MovieGrid, Pagination, SearchBar, GenreFilter, Toast
├── lib/             api.ts, auth.ts, favorite.ts, user.ts
├── login/ register/ logout/
├── movie/[id]/      single movie detail page
├── movies/          trending, popular, top-rated, upcoming, now-playing
├── profile/         account settings — profile info + password change
├── search/ favourites/
└── page.tsx         homepage

movieweb-backend/src/
├── auth/            JWT auth, guards, strategies
├── user/            profile, password, avatar endpoints
├── movie/           TMDB proxy endpoints
├── favorite/        favorites CRUD
└── common/          global response interceptor
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- A free [TMDB API key](https://www.themoviedb.org/documentation/api)

### Backend Setup

```bash
cd movieweb-backend
npm install
```

Create a `.env` file:
```
TMDB_API_KEY=your_tmdb_api_key
JWT_SECRET=your_jwt_secret
DATABASE_URL=your_database_connection_string
```

```bash
npm run start:dev   # runs on http://localhost:3000
```

### Frontend Setup

```bash
cd movieweb-frontend
npm install
```

Create a `.env.local` file:
```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

```bash
npm run dev          # runs on http://localhost:3001
```

---

## Roadmap

- [ ] TV show detail pages (`tv/[id]`)
- [ ] Sort/filter by rating and release year on category pages
- [ ] Pagination polish — jump-to-page, "showing X–Y of Z results"
- [ ] Cloud storage for avatar uploads (S3/Cloudinary)

---

## Author

Built by **Umair Ali** — a full-stack project demonstrating Next.js + NestJS integration, JWT authentication, file uploads, and real-world UX patterns.

Feel free to connect or reach out with feedback.

---

## License

This project is open source and available for learning purposes.
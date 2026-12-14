<div align="center">
  <img src="./public/logo.png" alt="BiteBook Logo" width="96" height="96" />
  <h1>BiteBook — Recipe Sharing &amp; Meal Planning Web App</h1>
  <p><strong>Share · Cook · Connect</strong></p>
  <p>
    A responsive React single-page application for discovering, creating, and organizing recipes,
    complete with an interactive 7-day drag-and-drop meal planner, automatic nutrition tracking,
    and seamless offline persistence.
  </p>

  <p>
    <a href="https://bitebook-chi.vercel.app" target="_blank">
      <strong>View Live Demo &rarr;</strong>
    </a>
    &nbsp;&middot;&nbsp;
    <a href="#key-features">Features</a>
    &nbsp;&middot;&nbsp;
    <a href="#getting-started">Getting Started</a>
    &nbsp;&middot;&nbsp;
    <a href="#demo-credentials">Demo Credentials</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/Vite-Bundler-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Vercel-Deployed-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

---

## Overview

**BiteBook** is a front-end web application built with **React, Vite, and Tailwind CSS**. It combines a community-style recipe catalog with practical personal cooking tools—including multi-criteria filtering, a 7-day drag-and-drop meal planner with live macro totals, user profiles with comment history, and a resilient dual-storage data layer (`json-server` + automatic `localStorage` fallback).

---

## Key Features

### Recipe Discovery & Management

- **Full Recipe CRUD:** Create, inspect, edit (pre-filled form), and delete recipes (with confirmation dialogs), supporting dynamic ingredient rows, cooking time, servings, categories (`Breakfast`, `Lunch`, `Dinner`, `Dessert`), dietary tags, cover images with fallback placeholders, and nutrition fields.
- **Multi-Criteria Search, Filter & Sort:** Filter by category, cooking time, servings, and dietary preferences; sort by creation date, rating, or alphabetical title; search across titles, descriptions, and ingredients.
- **Personalized Recommendations:** Dynamic recommendation carousel driven by favorited categories, recent search history, and top-rated/trending dishes.
- **Social Sharing & Deep Linking:** Share any dish via X (Twitter), Facebook, or one-click **Copy Link** with toast confirmation and clean client-side routes (`/recipes/:id`).

### Meal Planning & Nutrition

- **7-Day Drag-and-Drop Meal Planner:** Add recipes to a weekly calendar grid, drag and drop dishes across days or reorder them seamlessly, and persist schedules in `localStorage`.
- **Automatic Nutrition Tracking:** Visual breakdown of **calories, protein, fat, and carbs** per recipe with a **per-serving vs. total** toggle, dietary highlight badges, and real-time weekly nutrition summaries in the Meal Planner.

### Community, Profile & UX

- **Favorites, 5-Star Ratings & Comments:** Toggle favorites, submit clickable 5-star ratings with automatic average updates, and post comments with a live 500-character counter and formatted timestamps.
- **User Profile & Activity Hub (`/profile`):** Edit profile details and dietary preferences, view clickable activity stats, and switch across three tabs: **Created Recipes**, **Favorited Recipes**, and **My Comments** (linking directly back to each commented recipe).
- **Mock Authentication & Role-Based Permissions:** Client-side registration and login with form validation (email format, 8+ character password), circular user avatars, and owner/admin authorization for edit and delete actions.
- **Light/Dark Theme & Mobile-First Layout:** Smooth CSS-variable theme switching persisted in `localStorage` and responsive layouts tested across mobile (`375px`), tablet (`768px`), and desktop (`1280px`) viewports.

---

## Tech Stack

| Layer                  | Technologies                                                                        |
| :--------------------- | :---------------------------------------------------------------------------------- |
| **Core Framework**     | React, Vite, React Router (`react-router-dom`)                                      |
| **Styling & Icons**    | Tailwind CSS, CSS Custom Properties (Light/Dark Mode), `react-icons`                |
| **State Management**   | React Context API (`AuthContext`, `ThemeContext`, `RecipeContext`)                  |
| **Data & Persistence** | `json-server` (Local Mock REST API), `localStorage` (Offline Fallback & User State) |
| **Deployment**         | Vercel (with `vercel.json` SPA rewrite rules)                                       |

---

## Architecture Highlights

### Dual-Layer Data Persistence (Mock API + Automatic Offline Fallback)

Because static hosting platforms like Vercel do not run a local `json-server` instance, the API service layer (`src/services/api.js`) is designed to stay functional in both environments:

1. **Local Development:** Connects to `json-server` (`db.json`, pre-seeded with 10 diverse recipes) for full REST-like persistence.
2. **Static Production / Offline Mode:** Automatically detects when the mock API is unreachable, seeds initial data cleanly into `localStorage`, displays a subtle dismissible status banner, and keeps all CRUD, rating, commenting, and meal-planning flows working across page reloads.

### Project Structure

```text
├── public/
│   └── logo.png                  # Brand logo & browser favicon
├── src/
│   ├── components/
│   │   ├── auth/                 # LoginForm, RegisterForm
│   │   ├── comments/             # CommentForm, CommentList
│   │   ├── common/               # ConfirmDialog, ShareButtons, ThemeToggle, etc.
│   │   ├── layout/               # Navbar, Footer
│   │   ├── meal-planner/         # MealPlanner, CalendarView, weekly nutrition summary
│   │   ├── profile/              # ProfileEditForm
│   │   └── recipes/              # RecipeList, RecipeItem, RecipeForm, FilterBar, NutritionInfo, etc.
│   ├── context/                  # AuthContext, ThemeContext, RecipeContext
│   ├── data/                     # Bundled fallback seed recipes (initialRecipes.js)
│   ├── pages/                    # HomePage, RecipeDetailPage, MealPlannerPage, ProfilePage, LoginPage, RegisterPage
│   ├── services/                 # api.js (Mock API wrapper + localStorage fallback)
│   └── utils/                    # Form validators, auth helpers, nutrition & filter utilities
├── db.json                       # json-server mock database (10 curated recipes)
├── vercel.json                   # SPA client-side routing rewrite configuration
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** `v18+` and **npm**

### Installation

```bash
# 1. Clone the repository
git clone [https://github.com/nhk300172/RecipeSharingWebsite.git](https://github.com/nhk300172/RecipeSharingWebsite.git)
cd RecipeSharingWebsite

# 2. Install dependencies
npm install
```

### Running Locally

**Option A — Full Local Mode (React + `json-server` Mock API):**

```bash
npm run dev:all
```

- Frontend: `http://localhost:5173`
- Mock API: `http://localhost:3001/recipes`

**Option B — Frontend Only (`localStorage` Demo Mode):**

```bash
npm run dev
```

### Build & Lint

```bash
# Run ESLint checks
npm run lint

# Create a production build in /dist
npm run build

# Preview the production build locally
npm run preview
```

---

## Demo Credentials

You can register a brand-new account directly via `/register`, or sign in with the built-in admin account to test full CRUD moderation across all recipes:

| Role             | Email                        | Password         | Permissions                                                        |
| :--------------- | :--------------------------- | :--------------- | :----------------------------------------------------------------- |
| **Admin**        | `admin@recipeshare.com`      | `admin1234`      | Full CRUD across all recipes & comments                            |
| **Regular User** | _(Register via `/register`)_ | _(Min. 8 chars)_ | Create/edit/delete own recipes, favorite, rate, comment, meal plan |

> **Note:** Authentication is client-side mock auth intended for front-end demonstration; no real backend credentials are stored or transmitted.

---

## Deployment

Deployed on **Vercel** at **[bitebook-chi.vercel.app](https://bitebook-chi.vercel.app)**.

Client-side routes (`/recipes/:id`, `/meal-planner`, `/profile`, `/login`, `/register`) are configured via `vercel.json` so direct links and browser refreshes resolve cleanly without `404` errors:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

---

## Future Improvements

- Replace `json-server` / `localStorage` mock auth with a production REST API, PostgreSQL/MongoDB database, and JWT authentication.
- Add direct image file uploads via Cloudinary or S3 instead of external image URLs.
- Add unit and integration tests with Vitest & React Testing Library for filtering, nutrition calculations, and form validation.

---

## Documentation

- [**System Architecture & ADRs**](./docs/ARCHITECTURE.md) — Layered component/context diagrams (Mermaid), dual-layer persistence sequence flow, ER data model, and engineering trade-offs.
- [**Testing & QA Documentation**](./docs/TESTING.md) — Static verification gates, 18-case functional/edge-case test matrix, responsive/theme audit, and automated testing roadmap.

---

## Author

Built and maintained by **[Nguyễn Hoàng Khôi]** — [GitHub](https://github.com/nhk300172)

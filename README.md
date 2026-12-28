<div align="center">
  <img src="./frontend/public/logo.png" alt="BiteBook Logo" width="96" height="96" />
  <h1>BiteBook — Full-Stack Recipe Sharing &amp; Meal Planning Web App</h1>
  <p><strong>Share · Cook · Connect</strong></p>
  <p>
    A full-stack PERN (PostgreSQL, Express, React, Node.js) web application for discovering, creating,
    and organizing recipes, featuring JWT authentication, role-based access control, persistent ratings
    and comments, automatic nutrition tracking, an interactive 7-day drag-and-drop meal planner, and
    an automated GitHub Actions CI/CD pipeline.
  </p>

  <p>
    <a href="https://bitebook-chi.vercel.app" target="_blank">
      <strong>Live Demo (Frontend) &rarr;</strong>
    </a>
    &nbsp;&middot;&nbsp;
    <a href="https://recipesharingwebsite-49w4.onrender.com/api/health" target="_blank">
      <strong>API Health Check</strong>
    </a>
    &nbsp;&middot;&nbsp;
    <a href="#key-features">Features</a>
    &nbsp;&middot;&nbsp;
    <a href="#cicd-pipeline">CI/CD</a>
    &nbsp;&middot;&nbsp;
    <a href="#getting-started">Getting Started</a>
    &nbsp;&middot;&nbsp;
    <a href="#demo-credentials">Demo Credentials</a>
  </p>

  <p>
    <a href="https://github.com/nhk300172/RecipeSharingWebsite/actions/workflows/ci.yml" target="_blank">
      <img src="https://github.com/nhk300172/RecipeSharingWebsite/actions/workflows/ci.yml/badge.svg" alt="BiteBook Full-Stack CI" />
    </a>
    <a href="https://github.com/nhk300172/RecipeSharingWebsite/actions/workflows/cd.yml" target="_blank">
      <img src="https://github.com/nhk300172/RecipeSharingWebsite/actions/workflows/cd.yml/badge.svg" alt="BiteBook Backend CD" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/Vite-Bundler-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js & Express" />
    <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma&logoColor=white" alt="Prisma" />
    <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/GitHub_Actions-CI%2FCD-2088FF?style=flat-square&logo=github-actions&logoColor=white" alt="GitHub Actions CI/CD" />
    <img src="https://img.shields.io/badge/Vercel-Frontend-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
    <img src="https://img.shields.io/badge/Render-Backend-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Render" />
  </p>
</div>

---

## Overview

**BiteBook** is a full-stack recipe management and meal planning platform structured as a clean monorepo (`frontend/` + `backend/`). Powered by **React, Vite, and Tailwind CSS** on the client and **Node.js, Express, Prisma ORM, and Neon PostgreSQL** on the server, it delivers real database persistence, **JWT authentication** with `bcryptjs` password hashing, server-enforced **owner/admin authorization**, and an end-to-end **GitHub Actions CI/CD workflow** with protected `main` branch merges.

> **Live Demo Note:** The backend API is hosted on Render's Free tier and automatically spins down after 15 minutes of inactivity. The very first request after an idle period may take **30–50 seconds** to wake up the server before responding normally.

---

## Key Features

### Recipe Discovery & Management

- **Full Recipe CRUD (PostgreSQL-Backed):** Create, browse, edit (pre-filled form), and delete recipes (with confirmation dialogs), supporting dynamic ingredient lists, cooking time, servings, categories (`Breakfast`, `Lunch`, `Dinner`, `Dessert`), dietary tags, cover images with fallback placeholders, and nutrition fields.
- **Multi-Criteria Search, Filter & Sort:** Filter by category, cooking time, servings, and dietary preferences; sort by creation date, rating, or alphabetical title; search across titles, descriptions, and ingredients.
- **Personalized Recommendations:** Dynamic recommendation carousel driven by favorited categories, recent search history, and top-rated/trending dishes.
- **Social Sharing & Deep Linking:** Share any dish via X (Twitter), Facebook, or one-click **Copy Link** with clean client-side routes (`/recipes/:id`).

### Meal Planning & Nutrition

- **7-Day Drag-and-Drop Meal Planner:** Add recipes to a weekly calendar grid, drag and drop dishes across days or reorder them seamlessly, and persist schedules directly in PostgreSQL per authenticated user.
- **Automatic Nutrition Tracking:** Visual breakdown of **calories, protein, fat, and carbs** per recipe with a **per-serving vs. total** toggle, dietary highlight badges, and real-time weekly nutrition summaries in the Meal Planner.

### Authentication, Community & UX

- **JWT Authentication & Role-Based Authorization:** Secure account registration and login with `bcryptjs` password hashing, signed JWT Bearer tokens, show/hide password toggles, and server-side owner/admin checks for editing or deleting recipes and comments.
- **Persistent Favorites, 5-Star Ratings & Comments:** Bookmark favorite dishes, submit or update clickable 5-star ratings with persisted individual user scores (`userRating`) and automatic averages, post comments with a live 500-character counter, and delete comments (restricted to comment owners and admins).
- **User Profile & Activity Hub (`/profile`):** Update profile information and dietary preferences, view clickable activity stats, and switch across **Created Recipes**, **Favorited Recipes**, and **My Comments**.
- **Light/Dark Theme & Mobile-First Layout:** Smooth CSS-variable theme switching persisted in `localStorage`, aligned `max-w-7xl` responsive layout containers across Navbar/Content/Footer, custom-styled `<select>` dropdown indicators for both themes, and responsive layouts tested across mobile (`375px`), tablet (`768px`), and desktop (`1280px`) viewports.

---

## Tech Stack

| Layer                | Technologies                                                                                     |
| :------------------- | :----------------------------------------------------------------------------------------------- |
| **Frontend**         | React 18+, Vite, React Router (`react-router-dom`), Tailwind CSS, CSS Variables, `react-icons`   |
| **State Management** | React Context API (`AuthContext`, `ThemeContext`, `RecipeContext`)                               |
| **Backend API**      | Node.js, Express.js, CORS (multi-origin configuration), `dotenv`                                 |
| **Database & ORM**   | Neon PostgreSQL, Prisma ORM (schema migrations & seeding)                                        |
| **Auth & Security**  | JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Owner/Admin RBAC middleware                        |
| **CI/CD & DevOps**   | GitHub Actions (`ci.yml`, `cd.yml`), Branch Protection Rules, Render Deploy Hook, Vercel Git CI  |
| **Deployment**       | Vercel (Frontend SPA with `vercel.json` rewrites), Render (Express API), Neon (Cloud PostgreSQL) |

---

## Architecture & Project Structure

BiteBook uses a separated **monorepo architecture** so the React frontend, Express backend, and CI/CD workflows can be developed, verified, and deployed cleanly:

```text
RecipeSharingWebsite/
├── .github/
│   └── workflows/
│       ├── ci.yml                # Full-Stack CI (Frontend Lint/Build & Backend Prisma/Syntax Check)
│       └── cd.yml                # Backend CD (Neon Prisma Migrate Deploy & Render Deploy Hook)
│
├── frontend/                     # React + Vite + Tailwind CSS client (Deployed on Vercel)
│   ├── public/
│   │   └── logo.png              # Brand logo & browser favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/             # LoginForm, RegisterForm (with show/hide password)
│   │   │   ├── comments/         # CommentForm, CommentList (with owner/admin delete)
│   │   │   ├── common/           # ConfirmDialog
│   │   │   ├── filters/          # FilterBar, SearchInput, SortDropdown
│   │   │   ├── layout/           # Navbar, Footer, ThemeToggle, LoadingSpinner
│   │   │   ├── meal-planner/     # MealPlanner, CalendarView, weekly nutrition summary
│   │   │   ├── profile/          # ProfileEditForm
│   │   │   └── recipes/          # RecipeList, RecipeItem, RecipeForm, RatingStars, NutritionInfo, etc.
│   │   ├── context/              # AuthContext, ThemeContext, RecipeContext
│   │   ├── pages/                # HomePage, RecipeDetailPage, MealPlannerPage, ProfilePage, LoginPage, RegisterPage
│   │   ├── services/             # api.js (REST API client with Bearer JWT attachment)
│   │   ├── utils/                # Form validators, auth helpers, nutrition & filter utilities
│   │   └── index.css             # Global Tailwind styles, CSS variables & theme-aware form controls
│   ├── .env.example              # Frontend environment template (VITE_API_URL)
│   ├── vercel.json               # SPA client-side routing rewrite rules
│   └── package.json
│
├── backend/                      # Express + Prisma REST API (Deployed on Render)
│   ├── prisma/
│   │   ├── migrations/           # Prisma PostgreSQL migration history
│   │   ├── schema.prisma         # Relational schema (User, Recipe, Comment, Rating, Favorite, MealPlan)
│   │   └── seed.js               # Idempotent database seeder (demo/admin accounts + 10 recipes)
│   ├── src/
│   │   ├── config/               # Prisma Client singleton
│   │   ├── controllers/          # Route business logic
│   │   ├── middleware/           # JWT authentication & RBAC guards
│   │   ├── routes/               # auth.routes.js, recipe.routes.js, mealPlan.routes.js
│   │   └── server.js             # Express app, multi-origin CORS, health check & error handler
│   ├── .env.example              # Backend environment template
│   └── package.json
│
└── docs/                         # Technical Architecture & QA documentation
```

---

## API Overview

Base URL (Production): `https://recipesharingwebsite-49w4.onrender.com/api`

| Module           | Endpoint                                      | Access                 | Description                                                         |
| :--------------- | :-------------------------------------------- | :--------------------- | :------------------------------------------------------------------ |
| **Health**       | `GET /api/health`                             | Public                 | Verify Express server and Neon PostgreSQL connection                |
| **Auth**         | `POST /api/auth/register`                     | Public                 | Create a new user account and return JWT                            |
| **Auth**         | `POST /api/auth/login`                        | Public                 | Authenticate credentials and return JWT                             |
| **Auth**         | `GET / PUT /api/auth/me`                      | Authenticated          | Fetch or update current user profile & preferences                  |
| **Recipes**      | `GET /api/recipes`                            | Public / Optional Auth | List recipes (with personalized favorite/rating state if logged in) |
| **Recipes**      | `GET /api/recipes/:id`                        | Public / Optional Auth | Get recipe details, comments, average rating & `userRating`         |
| **Recipes**      | `POST /api/recipes`                           | Authenticated          | Create a new recipe                                                 |
| **Recipes**      | `PUT / DELETE /api/recipes/:id`               | Owner / Admin          | Update or delete an existing recipe                                 |
| **Interactions** | `POST /api/recipes/:id/favorite`              | Authenticated          | Toggle recipe bookmark/favorite                                     |
| **Interactions** | `POST /api/recipes/:id/rate`                  | Authenticated          | Submit or update a 1–5 star rating                                  |
| **Comments**     | `POST /api/recipes/:id/comments`              | Authenticated          | Post a comment on a recipe                                          |
| **Comments**     | `DELETE /api/recipes/:id/comments/:commentId` | Owner / Admin          | Delete a comment                                                    |
| **Meal Plan**    | `GET / PUT /api/meal-plan`                    | Authenticated          | Fetch or persist the user's 7-day weekly meal schedule              |

---

## CI/CD Pipeline

BiteBook enforces a protected **Pull Request -> Automated CI -> Automated CD** workflow on the `main` branch:

1. **Branch Protection (`main`):** Direct pushes to `main` are restricted. Every change must go through a Pull Request and pass both required status checks before merging.
2. **Continuous Integration (`.github/workflows/ci.yml`):** Triggered automatically on every Pull Request to `main` and push to `main` / `ci/**`, running two parallel jobs on Node.js 20:
   - **`Frontend CI (Lint & Build)`:** Runs `npm ci`, `npm run lint` (ESLint), and `npm run build` (Vite production bundle verification).
   - **`Backend CI (Prisma & Syntax Check)`:** Runs `npm ci`, `npx prisma validate`, `npx prisma generate`, and `node --check src/server.js`.
3. **Continuous Deployment:**
   - **Frontend (Vercel):** Automatically creates Preview deployments for every Pull Request and deploys to Production when merged into `main`.
   - **Backend (`.github/workflows/cd.yml`):** Render's native Auto-Deploy is disabled so deployments are strictly gated by CI. When `BiteBook Full-Stack CI` succeeds on `main` (or via manual `workflow_dispatch`), GitHub Actions automatically runs `npx prisma migrate deploy` against Neon PostgreSQL (`PRODUCTION_DATABASE_URL`) and triggers Render via a secured webhook (`BACKEND_DEPLOY_HOOK_URL`).

---

## Getting Started

### Prerequisites

- **Node.js** `v18+` (`v20` recommended, matching GitHub Actions CI) and **npm**
- A **PostgreSQL** database (local PostgreSQL instance or a free [Neon](https://neon.tech) database)

### 1. Clone the Repository

```bash
git clone [https://github.com/nhk300172/RecipeSharingWebsite.git](https://github.com/nhk300172/RecipeSharingWebsite.git)
cd RecipeSharingWebsite
```

### 2. Configure & Run the Backend (`backend/`)

```bash
cd backend
npm install
```

Create a `backend/.env` file based on `backend/.env.example`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
JWT_SECRET="your_super_secret_jwt_key_here"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

Run Prisma migrations, generate the client, seed initial data, and start the API server:

```bash
npm run build      # Runs: prisma generate && prisma migrate deploy
npm run seed       # Seeds demo/admin users and 10 starter recipes
npm run dev        # Starts Express server with nodemon at http://localhost:5000
```

### 3. Configure & Run the Frontend (`frontend/`)

Open a second terminal window:

```bash
cd frontend
npm install
```

Create a `frontend/.env` file based on `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite development server:

```bash
npm run dev        # Starts React app at http://localhost:5173
```

### Build & Lint (Frontend)

```bash
cd frontend
npm run lint       # Run ESLint checks
npm run build      # Create production bundle in frontend/dist
npm run preview    # Preview production bundle locally
```

---

## Demo Credentials

Register a brand-new account via `/register`, or log in with the seeded accounts to test standard user and admin moderation workflows:

| Role          | Email                        | Password         | Permissions                                                          |
| :------------ | :--------------------------- | :--------------- | :------------------------------------------------------------------- |
| **Admin**     | `admin@recipeshare.com`      | `admin123`       | Full CRUD moderation across all recipes & comments                   |
| **Demo User** | `demo@recipeshare.com`       | `password123`    | Create/edit/delete own recipes & comments, favorite, rate, meal plan |
| **New User**  | _(Register via `/register`)_ | _(Min. 8 chars)_ | Standard authenticated user permissions                              |

---

## Deployment

| Service      | Platform                                                 | Root Directory | Key Configuration                                                                                                                                 |
| :----------- | :------------------------------------------------------- | :------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Frontend** | [Vercel](https://bitebook-chi.vercel.app)                | `frontend`     | Framework: `Vite`, Env: `VITE_API_URL`, SPA fallback via `frontend/vercel.json`, Preview & Production auto-deploy on PR/merge                     |
| **Backend**  | [Render](https://recipesharingwebsite-49w4.onrender.com) | `backend`      | Build: `npm install --include=dev && npm run build`, Start: `npm start`, Auto-Deploy `Off` (triggered by GitHub Actions `cd.yml` via Deploy Hook) |
| **Database** | Neon PostgreSQL                                          | —              | Managed serverless PostgreSQL connected via `DATABASE_URL`; schema migrations applied automatically via `cd.yml`                                  |

---

## Future Improvements

- Direct recipe and avatar image uploads using **Cloudinary** or **AWS S3** instead of external URLs.
- Short-lived access tokens paired with **HttpOnly cookie refresh tokens** for hardened session management.
- Expand the existing GitHub Actions CI pipeline with automated unit and API integration tests using **Vitest + React Testing Library** (Frontend) and **Supertest** (Backend).
- Printable grocery shopping list generator aggregated automatically from the 7-day Meal Planner.

---

## Documentation

- [**System Architecture & ADRs**](./docs/ARCHITECTURE.md) — Architecture diagrams, data flow, ER model, CI/CD workflow design, and engineering trade-offs.
- [**Testing & QA Documentation**](./docs/TESTING.md) — Automated CI verification gates, functional/edge-case test matrix, and responsive/theme audit.

---

## Author

Built and maintained by **Nguyễn Hoàng Khôi** — [GitHub](https://github.com/nhk300172)

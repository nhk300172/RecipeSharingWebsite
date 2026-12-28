# Testing & Quality Assurance — BiteBook

This document records the verification strategy, full-stack test environments, end-to-end manual and CI/CD QA matrix, responsive/theme audit, and automated testing roadmap for **BiteBook**.

---

## 1. Testing Strategy & Environments

Before merging feature branches into `main` and deploying to **Render** (Backend) and **Vercel** (Frontend), every release passes through three verification gates:

1. **Automated Static Code, Build & Schema Gate (GitHub Actions — `.github/workflows/ci.yml`):** Enforced automatically on every Pull Request to `main` via Branch Protection rules, running two parallel jobs on Node.js 20 (`ubuntu-latest`):

   ```bash
   # Frontend CI (Lint & Build)
   cd frontend && npm ci && npm run lint && npm run build

   # Backend CI (Prisma & Syntax Check)
   cd backend && npm ci && npx prisma validate && npx prisma generate && node --check src/server.js
   ```

   _(Note: `npx prisma validate` and `npx prisma generate` run against a non-secret placeholder `DATABASE_URL` inside CI to avoid connecting to production data during Pull Request verification.)_

2. **Full-Stack Functional, Security & Edge-Case QA:** End-to-end verification of JWT authentication, Owner/Admin RBAC enforcement, PostgreSQL persistence across page reloads and incognito sessions, validation boundaries, drag-and-drop meal planning, multi-origin CORS, and gated CD rollout (`prisma migrate deploy` → Render Deploy Hook).
3. **Visual, Responsive & Accessibility Audit:** Cross-viewport verification (`375px`, `768px`, `1280px`) across both Light and Dark themes, including unified `max-w-7xl` layout alignment and custom `<select>` dropdown padding.

### Test Environments & Seeded Accounts

| Environment          | Frontend / Backend Endpoints                                                                                 | Persistence & Infrastructure                                                                                |
| :------------------- | :----------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| **Local Full-Stack** | Frontend: `http://localhost:5173`<br>Backend: `http://localhost:5000/api`                                    | Local Vite + Express API connected to Neon PostgreSQL via `DATABASE_URL`                                    |
| **CI Runner**        | GitHub Actions (`ubuntu-latest`, Node.js 20)                                                                 | Automated `ci.yml` PR/main checks (isolated from production DB); `cd.yml` runs migrations on `main` success |
| **Production Live**  | Frontend: `https://bitebook-chi.vercel.app`<br>Backend: `https://recipesharingwebsite-49w4.onrender.com/api` | Vercel (`frontend/` + `vercel.json`) + Render Web Service (`Auto-Deploy: Off`, Deploy Hook) + Neon          |

- **Admin Account:** `admin@recipeshare.com` / `admin123` (global edit/delete moderation across all recipes and comments).
- **Demo User Account:** `demo@recipeshare.com` / `password123` (standard authenticated permissions).
- **New User Account:** Registered dynamically via `/register` (`bcrypt`-hashed password persisted in PostgreSQL).

> **Note:** Remember to keep the seeded passwords above aligned with `backend/prisma/seed.js`.

---

## 2. Functional, Edge-Case & CI/CD Test Case Matrix

### A. Authentication, JWT Sessions & Role-Based Permissions

| ID        | Scenario                                     | Steps & Edge Cases                                                                                                                                | Expected Result                                                                                                                                                                   | Status |
| :-------- | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-01** | Login, Register Validation & Password Toggle | Submit malformed email, empty fields, or password `< 8` characters on `/login` and `/register`; click the eye icon to toggle password visibility. | Inline validation errors block invalid submissions; show/hide toggle switches password fields between masked and plain text cleanly.                                              | Passed |
| **TC-02** | Duplicate Email & Password Hashing           | Attempt registering an already-existing email address; inspect database records via Prisma.                                                       | Backend rejects duplicate email cleanly (`409` / validation error) without overwriting existing data; valid passwords are stored exclusively as `bcryptjs` hashes.                | Passed |
| **TC-03** | JWT Session Persistence & Hydration          | Log in, refresh (`F5`) on `/`, `/recipes/:id`, and `/profile`, then click `Logout`.                                                               | Token persists across reloads and hydrates user state via `GET /api/auth/me`; logging out clears token/state and strips user-specific controls immediately.                       | Passed |
| **TC-04** | Owner vs. Admin RBAC (UI + API)              | Compare Edit/Delete buttons as `DemoChef` vs. `AdminChef`; also test unauthorized `PUT`/`DELETE` requests with a non-owner token.                 | Regular users can edit/delete only their own recipes and comments; `AdminChef` can moderate all recipes/comments; Backend enforces RBAC independently with `401`/`403` responses. | Passed |
| **TC-05** | Guest Guards & Post-Login Redirect           | Log out and visit `/meal-planner`, `/profile`, or click `5-Star Rating` / `Log In to Comment` on `/recipes/:id`.                                  | Guests are cleanly prompted or redirected to `/login` carrying `location.state.from`, returning seamlessly after sign-in with zero crashes.                                       | Passed |

### B. Recipe CRUD & Form Validation (PostgreSQL)

| ID        | Scenario                             | Steps & Edge Cases                                                                                                               | Expected Result                                                                                                                                                         | Status |
| :-------- | :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-06** | `RecipeForm` Boundary Validation     | Click `Add Recipe`; submit blank title/instructions, `cookingTime = 0`, `servings = 0`, and invalid image URL (`abc`).           | Field-level red error messages display under each invalid input; form submission is blocked and modal remains open.                                                     | Passed |
| **TC-07** | Dynamic Ingredient Rows              | Click `+ Add Ingredient` 3 times, delete a middle row, then click remove on the final remaining row.                             | Rows add and remove accurately; removing the last remaining row resets its text instead of removing the input field.                                                    | Passed |
| **TC-08** | Create & Pre-Filled Edit Persistence | Create a recipe with dietary tags and nutrition fields; open Edit modal, modify fields, save, and verify in an Incognito window. | New recipe persists to Neon PostgreSQL (`POST /api/recipes`), pre-fills cleanly on Edit (`PUT /api/recipes/:id`), and is visible across fresh sessions.                 | Passed |
| **TC-09** | Recipe Delete Confirmation & Cascade | Click trash icon -> `Cancel` first -> click trash again -> `Delete Recipe` (test on Home and Detail pages).                      | `Cancel` preserves the recipe; confirming executes `DELETE /api/recipes/:id`, cascades associated comments/ratings/favorites, and redirects to `/` from `/recipes/:id`. | Passed |
| **TC-10** | Missing / Broken Image Fallback      | Create a recipe with an empty or unreachable image URL.                                                                          | Renders a styled monogram placeholder with recipe initial and category badge instead of a broken image icon.                                                            | Passed |

### C. Discovery, Detail View, Community & Profile

| ID        | Scenario                                        | Steps & Edge Cases                                                                                                                                             | Expected Result                                                                                                                                                                                        | Status |
| :-------- | :---------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-11** | Multi-Criteria Search, Filter & Sort            | Combine ingredient search, category (`Dinner`), cooking time filter, dietary tag, and sort (`Rating` / `A-Z` / `Newest`).                                      | Grid filters and sorts instantaneously; resetting filters restores the full PostgreSQL catalog.                                                                                                        | Passed |
| **TC-12** | Invalid Recipe ID Handling                      | Navigate directly to `/recipes/non-existent-id` in the address bar.                                                                                            | Backend returns `404` and UI renders a friendly `Recipe Not Found` view with a working `Back to Recipes` link.                                                                                         | Passed |
| **TC-13** | Persistent Favorites & Updatable 5-Star Ratings | Bookmark a recipe, submit a 4-star rating, press `F5`, then update the rating to 5 stars.                                                                      | Favorite state stays synced across Home, Detail, and Profile; `userRating` persists after `F5` (`Your rating: 4/5 (click to update)`); updating recalculates average without inflating `ratingsCount`. | Passed |
| **TC-14** | Comments: 500-Char Counter & Owner/Admin Delete | Post a comment near 500 chars as `DemoChef`, verify trash icon appears only on own comment, delete via `ConfirmDialog`; repeat as `AdminChef`.                 | Counter enforces the 500-character cap; comments persist in PostgreSQL; owners can delete own comments and `AdminChef` can delete any comment cleanly.                                                 | Passed |
| **TC-15** | Profile Hub, `My Comments` & Profile Editing    | Open `/profile`, click stat cards to switch tabs (`Created`, `Favorited`, `My Comments`), edit username/dietary tags (`PUT /api/auth/me`), and refresh (`F5`). | Stat cards switch tabs; `My Comments` links directly to each recipe; duplicate usernames are rejected; valid profile updates persist in PostgreSQL and sync across Navbar/UI.                          | Passed |

### D. Meal Planner, Nutrition, CORS & Cloud Deployment

| ID        | Scenario                                         | Steps & Edge Cases                                                                                                                                     | Expected Result                                                                                                                                                              | Status |
| :-------- | :----------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-16** | 7-Day Drag-and-Drop Meal Planner & Macros        | Add recipes to Monday/Tuesday, drag a dish to Wednesday, toggle `Per Serving` vs. `Total` nutrition on Detail page, and press `F5`.                    | Schedule saves via `PUT /api/meal-plan` to PostgreSQL; weekly calories/protein/fat/carbs recalculate accurately and persist across reloads and devices.                      | Passed |
| **TC-17** | Health Check, Multi-Origin CORS & API Resilience | Open `/api/health` on Render; call API from `https://bitebook-chi.vercel.app` and `http://localhost:5173`; inspect DevTools Console & Network.         | `/api/health` returns `{"status":"ok","database":"connected","recipes":...}`; zero CORS errors on allowed origins; graceful error banner displays if backend is unreachable. | Passed |
| **TC-18** | Vercel SPA Routing & Deep Linking                | On `https://bitebook-chi.vercel.app`, copy a recipe link, open in an Incognito tab, and press `F5` on `/recipes/:id`, `/meal-planner`, and `/profile`. | Direct deep links and full browser reloads resolve cleanly via `frontend/vercel.json` rewrites with HTTP `200` and zero `404` errors.                                        | Passed |

### E. CI/CD Pipeline & UI Consistency Verification

| ID        | Scenario                                      | Steps & Edge Cases                                                                                                                                            | Expected Result                                                                                                                                                                         | Status |
| :-------- | :-------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-19** | Pull Request CI Checks & Branch Protection    | Open PRs #1–#3 targeting `main`; inspect merge button while `Frontend CI (Lint & Build)` and `Backend CI (Prisma & Syntax Check)` are running and after pass. | Merge button stays blocked until both required GitHub Actions checks pass; both checks turn green cleanly (~13–18s per job on PR #3).                                                   | Passed |
| **TC-20** | Gated Backend CD & Render Deploy Hook         | Merge PR #2 (`cd/setup-backend-deploy`, commit `4d77ed5`) into `main`; inspect GitHub Actions `BiteBook Backend CD` and Render `Events` log.                  | `BiteBook Backend CD (#1)` auto-triggers after `BiteBook Full-Stack CI` succeeds on `main`, runs `npx prisma migrate deploy` on Neon, triggers Render via Deploy Hook, and goes `Live`. | Passed |
| **TC-21** | Vercel PR Preview & Production Auto-Deploy    | Inspect Vercel bot comment and status check on PR #1 and PR #3; merge into `main`.                                                                            | Vercel creates a `Ready` Preview deployment for each Pull Request and automatically updates Production (`bitebook-chi.vercel.app`) after merge.                                         | Passed |
| **TC-22** | Navbar/Footer Alignment & `<select>` Chevrons | Update `Navbar.jsx`/`Footer.jsx` to `max-w-7xl` (`sm:px-6 lg:px-8`) and add theme-aware `<select>` CSS in `index.css`; verify Home, Meal Planner & PR #3 CI.  | Navbar and Footer align flush with central content edges; dropdown arrows (`Newest First`, `Any time`, `Any servings`, `Monday`) sit cleanly inside padding across Light & Dark themes. | Passed |

---

## 3. Responsive & Theme Audit

| Viewport                | Breakpoint Target               | Layout & Contrast Checks                                                                                                                                                                  | Status |
| :---------------------- | :------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **Mobile (`375px`)**    | Single-column (`grid-cols-1`)   | Zero horizontal overflow; Profile 3-tab bar scrolls smoothly; modals, password toggles, and comment delete buttons remain easily tappable.                                                | Passed |
| **Tablet (`768px`)**    | Two-column (`sm:grid-cols-2`)   | Balanced recipe cards, comfortable spacing, aligned Navbar and Footer containers.                                                                                                         | Passed |
| **Desktop (`1280px`)**  | Three-column (`lg:grid-cols-3`) | Full catalog grid, aligned `max-w-7xl` (`px-4 sm:px-6 lg:px-8`) Navbar/Footer edges matching central content, clear visual hierarchy across catalog and weekly calendar grid.             | Passed |
| **Light & Dark Themes** | CSS Custom Properties           | Crisp contrast across inputs, custom `<select>` chevrons (`#475569` light / `#cbd5e1` dark), modals, API notice banners, rating stars, delete buttons, and logo container; persists `F5`. | Passed |

---

## 4. Automated Testing Roadmap

With the **GitHub Actions CI/CD pipeline (`ci.yml`, `cd.yml`) and Branch Protection already live**, the next iterations will expand automated test execution inside the existing CI workflow:

1. **Frontend Unit Tests (Vitest):** Pure logic coverage for `frontend/src/utils/` — search/filter/sort pipeline, recommendation scoring, per-serving/total & weekly nutrition math, form validators, and `authHelpers.js`.
2. **Frontend Component Integration Tests (React Testing Library):** Automated DOM tests for `LoginForm`/`RegisterForm` (including password toggles), `RecipeForm` dynamic ingredients, `RatingStars` persistent `userRating`, `CommentList` deletion dialogs, and `ProfilePage` tab switching.
3. **Backend API & RBAC Integration Tests (Vitest/Jest + Supertest):** Automated endpoint tests against an ephemeral PostgreSQL service container verifying JWT auth (`401`), Owner/Admin RBAC (`403`), recipe/comment CRUD (`200`/`201`), rating upsert calculations, and meal plan persistence.
4. **CI Pipeline Expansion:** Plug the Vitest, React Testing Library, and Supertest suites directly into the existing `.github/workflows/ci.yml` jobs so test failures block merges alongside ESLint, Vite build, Prisma validation, and syntax checks.

# System Architecture — BiteBook

This document outlines the full-stack PERN architecture, monorepo structure, authentication and authorization model, relational database design, and key engineering trade-offs behind **BiteBook** ([`https://bitebook-chi.vercel.app`](https://bitebook-chi.vercel.app)).

---

## 1. High-Level Architecture

BiteBook is a decoupled **Full-Stack PERN (PostgreSQL, Express, React, Node.js)** application organized as a single monorepo (`frontend/` + `backend/`). The system separates presentation, API orchestration, security middleware, and relational persistence across three cloud-hosted tiers:

```mermaid
flowchart TB
    User["User Browser (Desktop / Tablet / Mobile)"] --> Frontend

    subgraph Vercel["Frontend Tier — Vercel (frontend/)"]
        Frontend["React + Vite + Tailwind CSS SPA"]
        Pages["Pages: Home · RecipeDetail · MealPlanner · Profile · Login · Register"]
        Ctx["Context API: ThemeContext · AuthContext · RecipeContext"]
        ApiClient["src/services/api.js (Fetch Wrapper + Bearer JWT)"]
        LocalPrefs["Browser localStorage (JWT Token · Theme · Search History)"]

        Frontend --> Pages
        Pages --> Ctx
        Ctx --> ApiClient
        Ctx --> LocalPrefs
    end

    subgraph Render["Backend API Tier — Render (backend/)"]
        Express["Express.js Server (src/server.js · Multi-Origin CORS · /api/health)"]
        AuthMW["Auth & RBAC Middleware (JWT Verification · Optional Auth · Owner/Admin Guards)"]
        Routes["REST Routes: /api/auth · /api/recipes · /api/meal-plan"]
        Controllers["Controllers & Input Validation (bcryptjs · jsonwebtoken)"]
        Prisma["Prisma ORM Client (Singleton)"]

        Express --> AuthMW
        AuthMW --> Routes
        Routes --> Controllers
        Controllers --> Prisma
    end

    subgraph Neon["Database Tier — Neon Cloud"]
        Postgres[("Neon Serverless PostgreSQL (neondb)")]
    end

    ApiClient -->|"HTTPS JSON + Authorization: Bearer JWT"| Express
    Prisma -->|"SSL Pooled Connection (DATABASE_URL)"| Postgres
```

---

## 2. Frontend Context Hierarchy & Access Control

In `frontend/src/App.jsx`, global providers are nested intentionally to avoid circular dependencies and guarantee consistent access to authentication state across data-fetching and mutation hooks:

```text
ThemeProvider                # Independent UI theme state (Light/Dark + CSS variables)
 └── AuthProvider            # Active JWT session, /api/auth/me hydration, login/register/profile updates
      └── RecipeProvider     # Consumes auth state to load recipes, user ratings, favorites & meal plans
           └── BrowserRouter # Client-side routing (react-router-dom + vercel.json rewrites)
                └── AppShell # Shared layout shell (Navbar · API Status/Error Banner · Routes · Footer)
```

### Route Map & Access Control

| Route           | Page Component     | Access Level              | Notes                                                                                                                            |
| :-------------- | :----------------- | :------------------------ | :------------------------------------------------------------------------------------------------------------------------------- |
| `/`             | `HomePage`         | Public (Enhanced if Auth) | Recipe catalog, multi-criteria search/filter/sort, personalized suggestions, recipe creation modal                               |
| `/recipes/:id`  | `RecipeDetailPage` | Public (Enhanced if Auth) | Full instructions, Per-Serving/Total nutrition, persistent 5-star `userRating`, comments with Owner/Admin delete, social share   |
| `/meal-planner` | `MealPlannerPage`  | Auth Guarded              | Redirects guests to `/login` with return path; 7-day drag-and-drop weekly schedule persisted in PostgreSQL + live macro totals   |
| `/profile`      | `ProfilePage`      | Auth Guarded              | Profile & dietary preference editor (`PUT /api/auth/me`), clickable activity stats, tabs (`Created`, `Favorited`, `My Comments`) |
| `/login`        | `LoginPage`        | Public                    | Validated email/password login form with show/hide password toggle and post-login redirect                                       |
| `/register`     | `RegisterPage`     | Public                    | Account registration with email uniqueness check, 8+ char password validation, show/hide toggle, and avatar preview              |

### Defense-in-Depth Authorization (RBAC)

Authorization is enforced at **both layers**:

1. **Frontend UX Guards (`frontend/src/utils/authHelpers.js` & components):**
   - `isRecipeOwner(recipe, user)` and `canDeleteComment(comment, user)` toggle edit/delete controls cleanly in the UI.
   - `isAdmin(user)` unlocks global moderation controls for users with `role === "ADMIN"`.
   - Unauthenticated interactions (Add Recipe, Favorite, Rate, Comment, Meal Planner) redirect to `/login` with `location.state.from` so users return smoothly after signing in.
2. **Backend Security Enforcement (`backend/src/middleware/` & controllers):**
   - Every protected endpoint verifies the `Authorization: Bearer <token>` header via `jsonwebtoken`.
   - `PUT/DELETE /api/recipes/:id` and `DELETE /api/recipes/:id/comments/:commentId` independently verify record ownership or `ADMIN` role against PostgreSQL before mutating data, returning `401 Unauthorized` or `403 Forbidden` on violations.

---

## 3. Authenticated Request & Persistence Flow

All domain mutations follow a strict RESTful pipeline from client validation through JWT verification to ACID PostgreSQL persistence:

```mermaid
sequenceDiagram
    actor User
    participant UI as React Component (Form / Stars / Comments)
    participant Ctx as RecipeContext
    participant Api as frontend/src/services/api.js
    participant Express as Render Express API + CORS
    participant MW as Auth & RBAC Middleware
    participant Prisma as Prisma ORM
    participant DB as Neon PostgreSQL

    User->>UI: Trigger mutation (create/edit recipe, rate, comment, delete)
    UI->>UI: Client-side validation (required fields, length limits, positive numbers)
    UI->>Ctx: Invoke context action
    Ctx->>Api: Send HTTPS request with Bearer JWT
    Api->>Express: HTTP Request (POST / PUT / DELETE)
    Express->>Express: Validate Origin against CLIENT_URL allowlist
    Express->>MW: Verify JWT signature & attach req.user

    alt Invalid / Missing Token or Unauthorized Role
        MW-->>Api: 401 Unauthorized / 403 Forbidden
        Api-->>UI: Display inline error or redirect to /login
    else Authorized Request
        MW->>Prisma: Execute relational query / transaction
        Prisma->>DB: SQL INSERT / UPDATE / DELETE
        DB-->>Prisma: Committed row(s) & recalculated aggregates
        Prisma-->>Express: Normalized JSON payload
        Express-->>Api: 200 OK / 201 Created
        Api-->>Ctx: Sync state cleanly across pages
        Ctx-->>User: Re-render updated UI immediately
    end
```

---

## 4. Relational Data Model

### Logical Entity Relationship Diagram (Prisma + PostgreSQL)

```mermaid
erDiagram
    USER ||--o{ RECIPE : "authors"
    USER ||--o{ COMMENT : "writes"
    USER ||--o{ RATING : "submits"
    USER ||--o{ FAVORITE : "bookmarks"
    USER ||--o{ MEAL_PLAN_ITEM : "schedules"

    RECIPE ||--o{ COMMENT : "receives"
    RECIPE ||--o{ RATING : "scored_by"
    RECIPE ||--o{ FAVORITE : "bookmarked_in"
    RECIPE ||--o{ MEAL_PLAN_ITEM : "assigned_to"

    USER {
        string id PK
        string email UK
        string username
        string passwordHash
        string role
        string avatarUrl
        string dietaryPreferences
        datetime createdAt
    }

    RECIPE {
        string id PK
        string title
        string description
        string category
        string[] ingredients
        string[] instructions
        string[] dietaryTags
        int cookingTime
        int servings
        int calories
        int protein
        int fat
        int carbs
        string image
        string authorId FK
        datetime createdAt
        datetime updatedAt
    }

    COMMENT {
        string id PK
        string text
        string userId FK
        string recipeId FK
        datetime createdAt
    }

    RATING {
        string id PK
        int value
        string userId FK
        string recipeId FK
        datetime updatedAt
    }

    FAVORITE {
        string id PK
        string userId FK
        string recipeId FK
        datetime createdAt
    }

    MEAL_PLAN_ITEM {
        string id PK
        string dayOfWeek
        int orderIndex
        string userId FK
        string recipeId FK
    }
```

### Persistence Boundaries

1. **Neon PostgreSQL (Source of Truth):**
   - Managed via versioned Prisma migrations (`backend/prisma/migrations/`) and an idempotent seeder (`backend/prisma/seed.js`) that initializes demo/admin accounts and 10 curated starter recipes.
   - Unique constraints on `(userId, recipeId)` for both `Favorite` and `Rating` guarantee one bookmark and one updatable 1–5 star score per user per recipe, keeping `rating` (average), `ratingsCount`, and `userRating` accurate across reloads and devices.
   - Nutritional values are normalized **per serving** in the database and dynamically multiplied on the client when toggling **Total vs. Per-Serving** or aggregating weekly Meal Planner macros.
2. **Browser `localStorage` (Client-Only Lightweight State):**
   - Stores only the signed JWT session token, Light/Dark theme preference, and local recent search queries for personalized home recommendations. No application records or passwords are stored locally.

---

## 5. Key Architecture Decisions & Trade-offs (ADRs)

### ADR-01: Monorepo (`frontend/` + `backend/`) with Independent Cloud Deployments

- **Decision:** Structure the repository into isolated `frontend/` and `backend/` workspaces deployed separately to **Vercel** (Static SPA) and **Render** (Node Web Service), sharing a managed **Neon PostgreSQL** database.
- **Rationale:** Keeps frontend and backend changes atomic in a single Git history while leveraging each platform's strengths—Vercel's edge CDN for React/Vite assets and Render's Node runtime for Express + Prisma. Setting root directories (`frontend` on Vercel, `backend` on Render) prevents unnecessary rebuilds when only one side changes.
- **Trade-off:** Render's Free tier spins down idle containers after 15 minutes, introducing a 30–50 second cold-start delay on the first request after inactivity. Moving to an always-on tier or scheduled keep-alive eliminates this without code changes.

### ADR-02: Prisma ORM + Neon PostgreSQL over Mock `json-server` / `localStorage`

- **Decision:** Migrate all domain data from a local `json-server` file and browser `localStorage` fallback to a relational PostgreSQL schema accessed through Prisma ORM.
- **Rationale:** Guarantees cross-device persistence, referential integrity (cascading deletes when a recipe is removed), schema-safe migrations (`prisma migrate deploy` in Render's build pipeline), and real multi-user concurrency.
- **Trade-off:** Adds a build-time code-generation step (`prisma generate`) and requires managed environment secrets (`DATABASE_URL`, `JWT_SECRET`) across local and cloud environments.

### ADR-03: Stateless JWT Authentication + `bcryptjs` Password Hashing

- **Decision:** Authenticate users with `bcryptjs`-hashed passwords and signed JWT Bearer tokens (`jsonwebtoken`), using separate `JWT_SECRET` values per environment (local vs. Render production).
- **Rationale:** Keeps the Express API stateless and horizontally scalable, avoids cross-site cookie complications across distinct `.vercel.app` and `.onrender.com` domains, and isolates local development tokens from production sessions.
- **Trade-off:** Storing access tokens in `localStorage` is simpler for cross-origin SPAs than cross-domain `HttpOnly` cookies, though migrating to short-lived tokens with `HttpOnly` refresh cookies on a shared custom domain is a natural future hardening step.

### ADR-04: Multi-Origin CORS Allowlist with Trailing-Slash Normalization

- **Decision:** Parse a comma-separated `CLIENT_URL` environment variable in `backend/src/server.js`, trim whitespace, and strip trailing slashes before validating incoming `Origin` headers.
- **Rationale:** Prevents common production CORS misconfigurations (such as trailing `/` mismatches) while allowing both the live Vercel frontend (`https://bitebook-chi.vercel.app`) and local Vite development (`http://localhost:5173`) to communicate with the API simultaneously.

### ADR-05: React Context API over External State Libraries

- **Decision:** Partition client state across three focused React contexts (`ThemeContext`, `AuthContext`, `RecipeContext`) rather than adding Redux Toolkit or Zustand.
- **Rationale:** Keeps bundle size lean, avoids boilerplate, and maps cleanly onto the app's three distinct domains (appearance, identity, recipe/planner data).
- **Trade-off:** At significantly larger catalog sizes with paginated feeds and frequent background refreshes, adopting TanStack Query for server-state caching and invalidation would reduce manual state syncing.

### ADR-06: CSS Custom Properties + Tailwind CSS & Vercel SPA Rewrites

- **Decision:** Combine Tailwind utility classes with root CSS custom properties (`--bg-primary`, `--bg-surface`, `--text-primary`, `--text-secondary`, `--border-color`) and ship `frontend/vercel.json` rewriting `/(.*)` to `/index.html`.
- **Rationale:** Ensures cohesive Light/Dark theming across every view and modal, while guaranteeing direct deep links (`/recipes/:id`, `/meal-planner`, `/profile`) and full page refreshes (`F5`) resolve cleanly without `404` errors on Vercel.

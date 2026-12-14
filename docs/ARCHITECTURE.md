# System Architecture — BiteBook

This document outlines the front-end architecture, state management model, data persistence strategy, and key engineering trade-offs behind **BiteBook** (`https://bitebook-chi.vercel.app`).

---

## 1. High-Level Architecture

BiteBook is a client-side Single-Page Application (SPA) built with **React**, **Vite**, **React Router**, and **Tailwind CSS**. The codebase separates concerns into four layers: **Route Views & UI Components**, **Global Context State**, **Services & Pure Utilities**, and **Dual-Layer Persistence**.

```mermaid
flowchart TB
    User["User Browser (Desktop / Tablet / Mobile)"] --> Shell

    subgraph UI["Presentation Layer"]
        Shell["AppShell (Navbar · Dismissible Offline Banner · Routes · Footer)"]
        Pages["Pages: Home · RecipeDetail · MealPlanner · Profile · Login · Register"]
        Comps["Feature Components: recipes/ · meal-planner/ · comments/ · profile/ · auth/ · common/"]
        Shell --> Pages
        Pages --> Comps
    end

    subgraph State["Global State Layer (React Context API)"]
        ThemeCtx["ThemeContext (Light / Dark CSS Variables)"]
        AuthCtx["AuthContext (Session · Users · Profile)"]
        RecipeCtx["RecipeContext (Recipes · Favorites · Meal Plan · apiNotice)"]
    end

    subgraph Logic["Service & Utility Layer"]
        ApiSvc["src/services/api.js (REST Wrapper + Offline Fallback)"]
        Helpers["src/utils/ (authHelpers · validators · filter/sort · nutrition)"]
        Seed["src/data/initialRecipes.js (Bundled Fallback Seed)"]
    end

    subgraph Storage["Dual-Layer Persistence"]
        JsonSrv["json-server (Local Dev: db.json on :3001)"]
        LocalStore["Browser localStorage (Offline Fallback & User Scoped State)"]
    end

    Pages --> ThemeCtx
    Pages --> AuthCtx
    Pages --> RecipeCtx

    ThemeCtx --> LocalStore
    AuthCtx --> Helpers
    AuthCtx --> LocalStore
    RecipeCtx --> ApiSvc
    RecipeCtx --> Helpers

    ApiSvc -->|"Primary (Local Dev)"| JsonSrv
    ApiSvc -->|"Fallback (Vercel / Offline)"| LocalStore
    Seed -.->|"Initial seed if empty"| ApiSvc
```

---

## 2. Context Hierarchy & Dependency Order

In `src/App.jsx`, global providers are nested intentionally to avoid circular dependencies and guarantee synchronous access to user identity across data operations:

```text
ThemeProvider                # Independent UI theme state (Light/Dark + CSS variables)
 └── AuthProvider            # Active user session, account registry, profile updates
      └── RecipeProvider     # Consumes auth state for ownership, per-user favorites & meal plan
           └── BrowserRouter # Client-side routing (react-router-dom)
                └── AppShell # Shared layout shell + dismissible offline banner
```

### Route Map & Access Control

| Route           | Page Component     | Access Level | Notes                                                                                                    |
| :-------------- | :----------------- | :----------- | :------------------------------------------------------------------------------------------------------- |
| `/`             | `HomePage`         | Public       | Catalog, multi-criteria search/filter/sort, personalized suggestions, recipe creation modal              |
| `/recipes/:id`  | `RecipeDetailPage` | Public       | Full instructions, Per-Serving/Total nutrition, 5-star ratings, comments, social share, invalid-ID guard |
| `/meal-planner` | `MealPlannerPage`  | Auth Guarded | Prompts guests to sign in; 7-day drag-and-drop weekly schedule + live macro totals                       |
| `/profile`      | `ProfilePage`      | Auth Guarded | Profile editor, dietary tags, 3 clickable stat cards, 3 tabs (`Created`, `Favorited`, `My Comments`)     |
| `/login`        | `LoginPage`        | Public       | Validated email/password login form                                                                      |
| `/register`     | `RegisterPage`     | Public       | Account creation with email uniqueness and 8+ character password validation                              |

Role authorization is centralized in `src/utils/authHelpers.js`:

- `isRecipeOwner(recipe, user)` restricts recipe edits and deletions to the creator.
- `isAdmin(user)` grants global moderation permissions to the built-in administrator account (`admin@recipeshare.com`).

---

## 3. Dual-Layer Persistence Strategy

Because static hosting platforms such as Vercel do not execute a local `json-server` process, `src/services/api.js` implements an automatic two-tier persistence flow so the live demo remains 100% functional without a remote backend.

```mermaid
sequenceDiagram
    actor User
    participant Form as RecipeForm
    participant Ctx as RecipeContext
    participant Api as src/services/api.js
    participant Server as json-server (db.json)
    participant LS as Browser localStorage

    User->>Form: Submit recipe (create / edit / comment / rate)
    Form->>Form: Client-side validation (required fields, numbers > 0, URL)
    Form->>Ctx: Dispatch mutation (e.g. addRecipe)
    Ctx->>Api: Call REST wrapper

    Api->>Server: HTTP Request (GET / POST / PATCH / DELETE)
    alt Local Development (json-server reachable)
        Server-->>Api: 2xx JSON response
        Api->>LS: Mirror latest recipes to localStorage cache
        Api-->>Ctx: Return updated data (apiNotice = "")
    else Production on Vercel / Offline (Network error)
        Server--xApi: Connection refused / unreachable
        Api->>LS: Seed from initialRecipes.js (if empty) & apply mutation locally
        Api-->>Ctx: Return updated data + apiNotice ("Demo / Offline Mode...")
    end

    Ctx-->>User: Re-render UI & show dismissible status banner (if offline)
```

---

## 4. Data Model

### Logical Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ RECIPE : "creates"
    USER ||--o{ COMMENT : "posts"
    USER ||--o{ MEAL_PLAN_SLOT : "schedules"
    RECIPE ||--|| NUTRITION_INFO : "has_per_serving"
    RECIPE ||--o{ COMMENT : "receives"
    RECIPE ||--o{ MEAL_PLAN_SLOT : "included_in"

    USER {
        string email PK
        string username
        string role
        string avatarUrl
        string dietaryPreferences
    }

    RECIPE {
        string id PK
        string title
        string description
        string category
        number cookingTime
        number servings
        number rating
        number ratingsCount
        string image
        string author
        string authorEmail FK
        datetime createdAt
    }

    NUTRITION_INFO {
        number calories
        number protein
        number fat
        number carbs
    }

    COMMENT {
        string id PK
        string username
        string authorEmail FK
        string text
        datetime timestamp
    }

    MEAL_PLAN_SLOT {
        string dayOfWeek PK
        number orderIndex
        string recipeId FK
    }
```

### Physical Storage Layout

1. **Mock REST Database (`db.json`):** Stores a normalized `recipes` array (10 pre-seeded dishes). `nutritionalInfo` (always normalized **per serving**) and `comments[]` are embedded directly inside each recipe document to avoid multi-request waterfalls.
2. **Browser `localStorage` Keys:**
   - **Recipe cache & fallback:** Mirrors `recipes[]` from `db.json` or `src/data/initialRecipes.js`.
   - **Authentication & profile:** Stores active session user and registered account list.
   - **Per-user personalization:** Scopes favorites, 7-day meal schedules, and recent search queries cleanly so multiple accounts tested in the same browser stay isolated.
   - **UI preferences:** Persists `light` / `dark` theme state across reloads.

---

## 5. Key Architecture Decisions & Trade-offs (ADRs)

### ADR-01: React Context API over External State Libraries

- **Decision:** Split global state across three focused React contexts (`ThemeContext`, `AuthContext`, `RecipeContext`) rather than introducing Redux Toolkit or Zustand.
- **Rationale:** Zero extra dependency overhead, straightforward provider hierarchy, and sufficient performance for an interactive catalog of dozens to hundreds of recipes.
- **Trade-off:** If the dataset scales to thousands of live-updated items with high-frequency partial updates, migrating server state to TanStack Query would reduce unnecessary context re-renders.

### ADR-02: Dual-Layer `json-server` + `localStorage` Fallback

- **Decision:** Keep `json-server` for local REST development while automatically failing over to `localStorage` in static production builds.
- **Rationale:** Enables zero-cost deployment on Vercel with zero cold-start latency and full interactive CRUD/Meal Planner testing directly from the live demo link.
- **Trade-off:** Data created in production is scoped to the visitor's local browser and is not shared across devices. Replacing `src/services/api.js` with Supabase or a Node.js + PostgreSQL API is isolated to a single service module.

### ADR-03: Computed `My Comments` Aggregation via `flatMap`

- **Decision:** Compute the user's comment history dynamically on `ProfilePage` by scanning `recipes[].comments` with `Array.prototype.flatMap()`, enriching each comment with `recipeId`, `recipeTitle`, `recipeCategory`, and `recipeImage`.
- **Rationale:** Eliminates duplicate comment storage and prevents stale references when a recipe is edited or deleted.
- **Trade-off:** Linear `O(R * C)` scan on render, which is instantaneous at current scale; a future relational backend would serve this via an indexed `GET /users/:id/comments` endpoint.

### ADR-04: CSS Custom Properties + Tailwind CSS for Theming

- **Decision:** Pair Tailwind utility classes with root CSS variables (`--bg-primary`, `--bg-surface`, `--text-primary`, `--text-secondary`, `--border-color`).
- **Rationale:** Centralizes Light/Dark color tokens so surfaces, borders, and typography stay visually consistent across every page and modal with smooth transitions.

### ADR-05: SPA Rewrite Configuration on Vercel

- **Decision:** Include `vercel.json` rewriting all incoming paths (`/(.*)`) to `/index.html`.
- **Rationale:** Ensures deep links (`/recipes/1`, `/meal-planner`, `/profile`) and browser refreshes (`F5`) resolve cleanly through React Router without `404` errors.

# Testing & Quality Assurance — BiteBook

This document records the verification strategy, test environments, manual end-to-end test matrix, and automated testing roadmap for **BiteBook**.

---

## 1. Testing Strategy & Environments

Before merging feature branches to `main` and publishing to Vercel, every release undergoes three verification gates:

1. **Static Code & Build Verification:**
   ```bash
   npm run lint   # ESLint checks (0 errors required)
   npm run build  # Vite production bundle compilation into /dist
   ```
2. **Functional & Edge-Case Manual QA:** End-to-end verification of authentication, role guards, CRUD mutations, validation boundaries, drag-and-drop scheduling, nutrition math, and offline persistence.
3. **Visual, Responsive & Accessibility Audit:** Cross-viewport verification (`375px`, `768px`, `1280px`) across both Light and Dark themes.

### Test Environments & Demo Accounts

| Environment                      | URL / Command                         | Persistence Mode                                                 |
| :------------------------------- | :------------------------------------ | :--------------------------------------------------------------- |
| **Local Full Stack (Mock REST)** | `npm run dev:all` (`:5173` + `:3001`) | `json-server` writing to `db.json` + `localStorage` cache        |
| **Local Offline Fallback**       | `npm run dev` (`:5173` only)          | Browser `localStorage` seeded from `initialRecipes.js`           |
| **Production Live Demo**         | `https://bitebook-chi.vercel.app`     | Static Vercel build + `vercel.json` SPA routing + `localStorage` |

- **Admin Account:** `admin@recipeshare.com` / `admin1234` (global edit/delete permissions across all recipes).
- **Regular User Account:** Newly registered via `/register` (edit/delete restricted strictly to owned recipes).

---

## 2. Functional & Edge-Case Test Case Matrix

### A. Authentication & Role-Based Permissions

| ID        | Scenario                    | Steps & Edge Cases                                                                                              | Expected Result                                                                                                                                           | Status |
| :-------- | :-------------------------- | :-------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-01** | Login & Register Validation | Submit malformed email, empty fields, or password `< 8` characters on `/login` and `/register`.                 | Inline validation errors display; form submission is blocked until all inputs are valid.                                                                  | Passed |
| **TC-02** | Duplicate Account Guard     | Attempt registering an already-registered email address.                                                        | Clear duplicate-account error shown without overwriting existing user data.                                                                               | Passed |
| **TC-03** | Owner vs. Admin Permissions | Sign in as a regular user vs. `AdminChef` and inspect Edit/Delete controls on recipes created by other authors. | Regular users can edit/delete only their own recipes (`isRecipeOwner`); Admin can moderate all recipes (`isAdmin`) and displays the purple `Admin` badge. | Passed |
| **TC-04** | Protected Route Guards      | Log out and navigate directly to `/meal-planner` and `/profile`.                                                | Clean sign-in prompt cards render with working `Log In` and `Register` actions (no crashes or empty screens).                                             | Passed |

### B. Recipe CRUD & Form Validation

| ID        | Scenario                        | Steps & Edge Cases                                                                                                          | Expected Result                                                                                                                            | Status |
| :-------- | :------------------------------ | :-------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-05** | `RecipeForm` Validation         | Click `Add Recipe`; submit with blank title/instructions, `cookingTime = 0`, `servings = 0`, and invalid image URL (`abc`). | Field-level red error messages render under each invalid input; modal stays open.                                                          | Passed |
| **TC-06** | Dynamic Ingredient Rows         | Click `+ Add Ingredient` 3 times, remove a middle row, then click remove on the final remaining row.                        | Rows add/delete accurately; removing the last remaining row clears its value instead of removing the input field.                          | Passed |
| **TC-07** | Create & Pre-Filled Edit        | Create a recipe with dietary tags and nutrition fields; open Edit modal and modify title/ingredients.                       | Newly created recipe prepends to the catalog and updates the total count; Edit modal pre-fills all existing values and saves updates live. | Passed |
| **TC-08** | Delete Confirmation Dialog      | Click trash icon -> click `Cancel` first -> click trash again -> click `Delete Recipe` (test on both Home and Detail page). | `Cancel` preserves the recipe; confirming deletes it immediately and redirects to `/` if triggered from `/recipes/:id`.                    | Passed |
| **TC-09** | Missing / Broken Image Fallback | Create a recipe with an empty or unreachable image URL.                                                                     | Renders a styled monogram placeholder with recipe initial and category badge instead of a broken image icon.                               | Passed |

### C. Discovery, Detail View, Community & Profile

| ID        | Scenario                             | Steps & Edge Cases                                                                                                              | Expected Result                                                                                                                                             | Status |
| :-------- | :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-10** | Multi-Criteria Search, Filter & Sort | Combine ingredient search, category (`Dinner`), cooking time filter, dietary tag, and sort order (`Rating` / `A-Z` / `Newest`). | Grid filters and sorts instantaneously; clearing filters restores full catalog.                                                                             | Passed |
| **TC-11** | Invalid Recipe ID Route              | Visit `/recipes/999999` directly in the address bar.                                                                            | Renders a friendly `Recipe Not Found` state with a working `Back to Recipes` link.                                                                          | Passed |
| **TC-12** | Favorites & 5-Star Ratings           | Toggle heart on Home and submit a 5-star rating on `/recipes/:id`, then refresh (`F5`).                                         | Heart state stays synced across Home, Detail, and Profile; average rating and `ratingsCount` recalculate and persist.                                       | Passed |
| **TC-13** | Comments & 500-Char Counter          | Type a comment up to 500 characters and post on two different recipes.                                                          | Live counter tracks remaining characters and enforces the 500-character limit; comments render with timestamps and persist after `F5`.                      | Passed |
| **TC-14** | Profile Hub & `My Comments` Tab      | Open `/profile`, click the `Comments Posted` stat card, inspect the `My Comments` tab, and click `View Recipe ->`.              | Clicking stat cards switches tabs; `My Comments` lists all user comments newest-first with recipe thumbnail/title and navigates directly to `/recipes/:id`. | Passed |
| **TC-15** | Profile Editing & Username Check     | Click `Edit Profile`, test duplicate username error, then update dietary preferences and save.                                  | Duplicate username is blocked; valid update shows green success banner and syncs dietary badges and Navbar display name immediately.                        | Passed |

### D. Meal Planner, Nutrition, Persistence & Deployment

| ID        | Scenario                                     | Steps & Edge Cases                                                                                                                     | Expected Result                                                                                                                                        | Status |
| :-------- | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :----- |
| **TC-16** | 7-Day Drag-and-Drop Meal Planner & Nutrition | Add recipes to Monday/Tuesday, drag a dish to Wednesday, toggle `Per Serving` vs. `Total` on detail page, and press `F5`.              | Drag-and-drop updates daily slots smoothly; weekly calories/protein/fat/carbs recalculate accurately; schedule persists after reload.                  | Passed |
| **TC-17** | Offline Fallback & Dismissible Banner        | Stop `json-server` (or test on Vercel), perform CRUD, click `×` on the amber status banner, and navigate between tabs.                 | Mutations save to `localStorage` without errors; clicking `×` dismisses the banner across SPA route transitions and reappears cleanly on hard refresh. | Passed |
| **TC-18** | Vercel SPA Routing & Social Sharing          | On `bitebook-chi.vercel.app`, copy link from `/recipes/1`, open in an Incognito tab, and press `F5` on `/meal-planner` and `/profile`. | Clipboard copy shows toast confirmation; direct URLs and `F5` reloads return HTTP 200 with zero `404` errors via `vercel.json`.                        | Passed |

---

## 3. Responsive & Theme Audit

| Viewport                | Breakpoint Target               | Layout & Contrast Checks                                                                                                                    | Status |
| :---------------------- | :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------ | :----- |
| **Mobile (`375px`)**    | Single-column (`grid-cols-1`)   | Zero horizontal page overflow; Profile 3-tab bar scrolls smoothly horizontally; modals fit comfortably within viewport.                     | Passed |
| **Tablet (`768px`)**    | Two-column (`sm:grid-cols-2`)   | Balanced recipe cards, readable spacing, aligned Navbar and Footer containers.                                                              | Passed |
| **Desktop (`1280px`)**  | Three-column (`lg:grid-cols-3`) | Full catalog grid, aligned `max-w-6xl` Navbar/Footer edges, clear visual hierarchy even at zoomed-out inspection.                           | Passed |
| **Light & Dark Themes** | CSS Custom Properties           | Crisp contrast across inputs, modals, amber offline banner, cards, and BiteBook logo container in both themes; choice persists across `F5`. | Passed |

---

## 4. Automated Testing Roadmap

To complement manual QA in future iterations, the following automated testing pyramid is planned:

1. **Unit Tests (Vitest):** Pure logic tests for `src/utils/` — search/filter/sort pipeline, recommendation scoring, per-serving/total & weekly nutrition math, form validators, and `authHelpers.js`.
2. **Component Integration Tests (React Testing Library):** Automated DOM tests for `LoginForm`, `RecipeForm` dynamic ingredients, `CommentForm` 500-char limit, and `ProfilePage` tab switching (`Created`, `Favorited`, `My Comments`).
3. **CI Pipeline (GitHub Actions):** Run `npm run lint`, `npm test`, and `npm run build` automatically on every pull request targeting `main`.

import { INITIAL_RECIPES } from "./initialRecipes";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const RECIPES_STORAGE_KEY = "recipe_app_recipes";

const readLocalRecipes = () => {
  try {
    const raw = localStorage.getItem(RECIPES_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(INITIAL_RECIPES));
  return INITIAL_RECIPES;
};

const saveLocalRecipes = (recipes) => {
  localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(recipes));
};

export const recipeApi = {
  async getAll() {
    try {
      const res = await fetch(`${API_BASE_URL}/recipes`);
      if (!res.ok) throw new Error("Failed to load recipes from server");
      const data = await res.json();
      saveLocalRecipes(data);
      return { data, fromFallback: false };
    } catch {
      const localData = readLocalRecipes();
      return {
        data: localData,
        fromFallback: true,
        error: "Mock API unavailable — showing locally saved recipes.",
      };
    }
  },

  async create(recipePayload) {
    const newRecipe = {
      ...recipePayload,
      id: Date.now(),
      rating: recipePayload.rating ?? 0,
      ratingsCount: recipePayload.ratingsCount ?? 0,
      comments: recipePayload.comments ?? [],
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/recipes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRecipe),
      });
      if (!res.ok) throw new Error("Failed to create recipe");
      const created = await res.json();
      const updated = [created, ...readLocalRecipes()];
      saveLocalRecipes(updated);
      return { data: created, fromFallback: false };
    } catch {
      const updated = [newRecipe, ...readLocalRecipes()];
      saveLocalRecipes(updated);
      return { data: newRecipe, fromFallback: true };
    }
  },

  async update(id, updates) {
    const localList = readLocalRecipes();
    const updatedLocal = localList.map((r) =>
      String(r.id) === String(id) ? { ...r, ...updates } : r
    );
    const target = updatedLocal.find((r) => String(r.id) === String(id));

    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update recipe");
      const saved = await res.json();
      saveLocalRecipes(
        localList.map((r) => (String(r.id) === String(id) ? saved : r))
      );
      return { data: saved, fromFallback: false };
    } catch {
      saveLocalRecipes(updatedLocal);
      return { data: target, fromFallback: true };
    }
  },

  async remove(id) {
    const filtered = readLocalRecipes().filter((r) => String(r.id) !== String(id));
    try {
      const res = await fetch(`${API_BASE_URL}/recipes/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete recipe");
      saveLocalRecipes(filtered);
      return { success: true, fromFallback: false };
    } catch {
      saveLocalRecipes(filtered);
      return { success: true, fromFallback: true };
    }
  },

  async syncUserProfile(user) {
    try {
      await fetch(`${API_BASE_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
    } catch {
      // localStorage already persists the user profile in AuthContext
    }
  },
};
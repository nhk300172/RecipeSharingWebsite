import { createContext, useContext, useEffect, useState } from "react";
import { recipeApi } from "../services/api";

const RecipeContext = createContext();

const FAVORITES_KEY = "recipe_app_favorites";
const SEARCH_HISTORY_KEY = "recipe_app_recent_searches";
const MEAL_PLAN_KEY = "recipe_app_meal_plan";

const EMPTY_WEEK = {
  Monday: [],
  Tuesday: [],
  Wednesday: [],
  Thursday: [],
  Friday: [],
  Saturday: [],
  Sunday: [],
};

export function RecipeProvider({ children }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState("");

  const [favorites, setFavorites] = useState(() => {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  });

  const [recentSearches, setRecentSearches] = useState(() => {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  });

  const [mealPlan, setMealPlan] = useState(() => {
    const raw = localStorage.getItem(MEAL_PLAN_KEY);
    return raw ? JSON.parse(raw) : EMPTY_WEEK;
  });

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const { data, error } = await recipeApi.getAll();
      if (active) {
        setRecipes(data);
        setApiNotice(error || "");
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    localStorage.setItem(MEAL_PLAN_KEY, JSON.stringify(mealPlan));
  }, [mealPlan]);

  const addRecipe = async (payload) => {
    const { data } = await recipeApi.create(payload);
    setRecipes((prev) => [data, ...prev]);
    return data;
  };

  const editRecipe = async (id, updates) => {
    const { data } = await recipeApi.update(id, updates);
    setRecipes((prev) =>
      prev.map((r) => (String(r.id) === String(id) ? data : r)),
    );
    return data;
  };

  const deleteRecipe = async (id) => {
    await recipeApi.remove(id);
    setRecipes((prev) => prev.filter((r) => String(r.id) !== String(id)));
    setFavorites((prev) =>
      prev.filter((favId) => String(favId) !== String(id)),
    );
  };

  const toggleFavorite = (recipeId) => {
    setFavorites((prev) =>
      prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId],
    );
  };

  const rateRecipe = async (id, starValue) => {
    const target = recipes.find((r) => String(r.id) === String(id));
    if (!target) return;
    const prevCount = target.ratingsCount || 1;
    const nextCount = prevCount + 1;
    const nextAvg = Number(
      (((target.rating || 0) * prevCount + starValue) / nextCount).toFixed(1),
    );
    await editRecipe(id, { rating: nextAvg, ratingsCount: nextCount });
  };

  const addComment = async (id, { username, text }) => {
    const target = recipes.find((r) => String(r.id) === String(id));
    if (!target) return;
    const newComment = {
      id: Date.now(),
      username: username || "Guest",
      text: text.trim().slice(0, 500),
      timestamp: new Date().toISOString(),
    };
    const nextComments = [newComment, ...(target.comments || [])];
    await editRecipe(id, { comments: nextComments });
  };

  const recordSearch = (term) => {
    const clean = term.trim().toLowerCase();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t !== clean)].slice(0, 8),
    );
  };

  return (
    <RecipeContext.Provider
      value={{
        recipes,
        loading,
        apiNotice,
        favorites,
        recentSearches,
        mealPlan,
        setMealPlan,
        addRecipe,
        editRecipe,
        deleteRecipe,
        toggleFavorite,
        rateRecipe,
        addComment,
        recordSearch,
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useRecipes = () => useContext(RecipeContext);

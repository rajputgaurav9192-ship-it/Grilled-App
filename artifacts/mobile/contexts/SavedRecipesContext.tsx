import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";

import { useAuth } from "@/contexts/AuthContext";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { Recipe } from "@/lib/gemini";

export type SavedRecipe = Recipe & {
  id: string;
  imageUrl: string;
  createdAt: number;
};

type SavedValue = {
  recipes: SavedRecipe[];
  save: (r: Omit<SavedRecipe, "id" | "createdAt">) => Promise<SavedRecipe>;
  remove: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<SavedValue | null>(null);

function localKey(uid: string) {
  return `gilded.saved.${uid}`;
}

function newId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export function SavedRecipesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);

  const refresh = useCallback(async () => {
    if (!user) {
      setRecipes([]);
      return;
    }
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("recipes")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (!error && data) {
          const mapped: SavedRecipe[] = data.map((row: any) => ({
            id: row.id,
            createdAt: new Date(row.created_at).getTime(),
            imageUrl: row.image_url,
            title: row.title,
            description: row.description,
            servings: row.servings,
            time: row.time,
            ingredients: row.ingredients ?? [],
            steps: row.steps ?? [],
            searchQuery: row.search_query ?? "",
          }));
          setRecipes(mapped);
          return;
        }
      } catch {
        // fall through to local
      }
    }
    const raw = await AsyncStorage.getItem(localKey(user.id));
    setRecipes(raw ? JSON.parse(raw) : []);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const save: SavedValue["save"] = async (r) => {
    if (!user) throw new Error("Not signed in");
    const saved: SavedRecipe = { ...r, id: newId(), createdAt: Date.now() };

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("recipes")
          .insert({
            user_id: user.id,
            title: r.title,
            description: r.description,
            servings: r.servings,
            time: r.time,
            ingredients: r.ingredients,
            steps: r.steps,
            search_query: r.searchQuery,
            image_url: r.imageUrl,
          })
          .select()
          .single();
        if (!error && data) {
          saved.id = data.id;
          saved.createdAt = new Date(data.created_at).getTime();
        }
      } catch {
        // ignore, fall back to local
      }
    }
    const next = [saved, ...recipes];
    setRecipes(next);
    await AsyncStorage.setItem(localKey(user.id), JSON.stringify(next));
    return saved;
  };

  const remove = async (id: string) => {
    if (!user) return;
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from("recipes").delete().eq("id", id).eq("user_id", user.id);
      } catch {
        // ignore
      }
    }
    const next = recipes.filter((r) => r.id !== id);
    setRecipes(next);
    await AsyncStorage.setItem(localKey(user.id), JSON.stringify(next));
  };

  return <Ctx.Provider value={{ recipes, save, remove, refresh }}>{children}</Ctx.Provider>;
}

export function useSavedRecipes() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSavedRecipes must be inside SavedRecipesProvider");
  return v;
}

"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { searchDishes } from "@/services/dish-service";
import type { Plat, TypePlatListe } from "@/services/types";
import { Leaf, Loader2, Search } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import DishList from "./dish-list";

export const TYPE_ORDER: TypePlatListe[] = ["ENTREE", "PLAT", "ACCOMPAGNEMENT", "DESSERT", "FROMAGE", "BOISSON", "FORMULE"];

export const CHIP_CLASS =
  "rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ring-inset transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

export function chipClass(active: boolean) {
  return cn(
    CHIP_CLASS,
    active ? "bg-primary text-primary-foreground ring-primary" : "bg-primary/5 text-primary ring-primary/10 hover:bg-primary/10"
  );
}

// Below this length the API refuses the search
const MIN_LENGTH = 2;
const DEBOUNCE_MS = 300;

/**
 * Search over every canonical dish, with optional type and vegetarian filters.
 * Results link to the dish pages.
 */
export default function DishSearch() {
  const t = useTranslations("DishesPage.finder");
  const tTags = useTranslations("DishTags");
  const format = useFormatter();
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypePlatListe | null>(null);
  const [vegetarian, setVegetarian] = useState(false);
  const [results, setResults] = useState<Plat[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  // Only the answer to the latest request is shown
  const requestId = useRef(0);

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < MIN_LENGTH) {
      setResults(null);
      setLoading(false);
      return;
    }
    const id = ++requestId.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      const result = await searchDishes(trimmed, type, vegetarian).catch(() => null);
      if (id !== requestId.current) return;
      setLoading(false);
      setError(!result?.success);
      setResults(result?.success ? result.data : []);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed, type, vegetarian]);

  return (
    <section aria-labelledby="dish-search-title" className="space-y-4">
      <h2 id="dish-search-title" className="sr-only">
        {t("title")}
      </h2>
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <Input
          type="search"
          className="h-14 rounded-2xl bg-card/60 border-primary/10 pl-12 pr-12 text-base shadow-xs focus-visible:ring-primary/20"
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {loading && (
          <Loader2
            className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-muted-foreground"
            aria-hidden="true"
          />
        )}
      </div>

      <div role="group" aria-label={t("filters")} className="flex flex-wrap gap-2">
        {[null, ...TYPE_ORDER].map((value) => (
          <button
            key={value ?? "all"}
            type="button"
            aria-pressed={type === value}
            onClick={() => setType(value)}
            className={chipClass(type === value)}
          >
            {value === null ? t("allTypes") : tTags(`types.${value}`)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={vegetarian}
          onClick={() => setVegetarian((v) => !v)}
          className={cn(chipClass(vegetarian), "inline-flex items-center gap-1.5")}
        >
          <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
          {t("vegetarian")}
        </button>
      </div>

      <div aria-live="polite">
        {results !== null && (
          <div className="rounded-2xl border border-primary/5 bg-card/50 px-4 py-2 shadow-xs">
            {error ? (
              <p className="py-6 text-center text-muted-foreground">{t("error")}</p>
            ) : results.length === 0 ? (
              <p className="py-6 text-center text-muted-foreground">{t("noResults", { query: trimmed })}</p>
            ) : (
              <>
                <p className="pt-2 text-xs font-semibold uppercase text-muted-foreground">
                  {t("results", { count: results.length })}
                </p>
                <DishList
                  dishes={results}
                  ranked={false}
                  value={(dish) =>
                    typeof dish.nb_libelles === "number" ? t("spellings", { count: dish.nb_libelles, formatted: format.number(dish.nb_libelles) }) : null
                  }
                />
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

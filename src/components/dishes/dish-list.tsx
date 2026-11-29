"use client";

import DishTags from "@/components/restaurants/slug/dish-tags";
import { Link } from "@/i18n/routing";
import { buildDishSlug } from "@/lib/dish-slug";
import { cn } from "@/lib/utils";
import type { Plat } from "@/services/types";
import { useTranslations } from "next-intl";

type DishListProps = {
  dishes: Plat[];
  /** Text on the right of each row (number of restaurants, servings...). */
  value?: (dish: Plat) => string | null;
  /** Show the dish tags under the name. */
  tags?: boolean;
  /** Show the rank before the name. */
  ranked?: boolean;
  className?: string;
};

/**
 * A list of canonical dishes, each linking to its dish page.
 */
export default function DishList({ dishes, value, tags = true, ranked = true, className }: DishListProps) {
  const t = useTranslations("DishesPage");

  return (
    <ol className={cn("divide-y divide-primary/5", className)}>
      {dishes.map((dish, index) => (
        <li key={dish.code} className="flex items-center gap-3 py-2.5">
          {ranked && (
            <span className="w-7 shrink-0 text-center text-sm font-bold text-primary tabular-nums">{index + 1}</span>
          )}
          <div className="min-w-0 flex-1">
            <Link
              href={`/dishes/${buildDishSlug(dish)}`}
              className="rounded-sm font-medium wrap-break-word hover:text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t("openDish", { name: dish.libelle })}
            >
              {dish.libelle}
            </Link>
            {tags && <DishTags plat={dish} className="mt-1" />}
          </div>
          {value && (
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{value(dish)}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

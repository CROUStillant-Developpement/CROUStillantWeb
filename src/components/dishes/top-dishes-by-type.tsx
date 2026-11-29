"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PlatsParType, TypePlatListe } from "@/services/types";
import { Trophy } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import DishList from "./dish-list";
import { TYPE_ORDER } from "./dish-search";

/**
 * The most served dishes of each type, one tab per type.
 */
export default function TopDishesByType({ dishes }: { dishes: PlatsParType }) {
  const t = useTranslations("DishesPage.byType");
  const tTags = useTranslations("DishTags");
  const format = useFormatter();
  const types = TYPE_ORDER.filter((type) => (dishes[type] ?? []).length > 0);

  if (types.length === 0) return null;

  return (
    <section aria-labelledby="top-by-type-title" className="space-y-4">
      <div>
        <h2 id="top-by-type-title" className="flex items-center gap-2 text-xl sm:text-2xl font-black uppercase tracking-tight text-primary">
          <Trophy className="h-6 w-6" aria-hidden="true" />
          {t("title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("description")}</p>
      </div>
      <Tabs defaultValue={types.includes("PLAT") ? "PLAT" : types[0]}>
        <div className="overflow-x-auto pb-1">
          <TabsList>
            {types.map((type) => (
              <TabsTrigger key={type} value={type}>
                {tTags(`types.${type}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {types.map((type: TypePlatListe) => (
          <TabsContent key={type} value={type}>
            <div className="rounded-2xl border border-primary/5 bg-card/50 px-4 py-1 shadow-xs">
              <DishList
                dishes={dishes[type]}
                value={(dish) =>
                  typeof dish.total === "number"
                    ? t("servings", { count: dish.total, formatted: format.number(dish.total) })
                    : null
                }
              />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

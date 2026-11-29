"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatToISODate } from "@/lib/utils";
import type { PlatsPopulaires } from "@/services/types";
import { Flame } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import DishList from "./dish-list";
import { TYPE_ORDER } from "./dish-search";

const PER_TYPE = 5;

type PopularDishesProps = {
  today: PlatsPopulaires | null;
  week: PlatsPopulaires | null;
};

function hasDishes(period: PlatsPopulaires | null): boolean {
  return !!period && TYPE_ORDER.some((type) => (period.types[type] ?? []).length > 0);
}

/**
 * The dishes served in the most restaurants today or this week, per type.
 * Opens on today, or on the week when no menu is published for today yet
 * (weekends, early in the morning).
 */
export default function PopularDishes({ today, week }: PopularDishesProps) {
  const t = useTranslations("DishesPage.popular");
  const [period, setPeriod] = useState<"jour" | "semaine">(hasDishes(today) ? "jour" : "semaine");

  if (!hasDishes(today) && !hasDishes(week)) return null;

  return (
    <section aria-labelledby="popular-dishes-title" className="space-y-4">
      <Tabs value={period} onValueChange={(value) => setPeriod(value as "jour" | "semaine")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="popular-dishes-title" className="flex items-center gap-2 text-xl sm:text-2xl font-black uppercase tracking-tight text-primary">
            <Flame className="h-6 w-6" aria-hidden="true" />
            {t("title")}
          </h2>
          <TabsList>
            <TabsTrigger value="jour">{t("today")}</TabsTrigger>
            <TabsTrigger value="semaine">{t("week")}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="jour">
          <PeriodGrid period={today} empty={t("noMenuToday")} />
        </TabsContent>
        <TabsContent value="semaine">
          <PeriodGrid period={week} empty={t("noMenuWeek")} />
        </TabsContent>
      </Tabs>
    </section>
  );
}

function PeriodGrid({ period, empty }: { period: PlatsPopulaires | null; empty: string }) {
  const t = useTranslations("DishesPage.popular");
  const tTags = useTranslations("DishTags");
  const format = useFormatter();

  if (!period || !hasDishes(period)) {
    return <p className="py-6 text-muted-foreground">{empty}</p>;
  }

  const date = (value: string) => format.dateTime(formatToISODate(value), { day: "numeric", month: "long" });
  const types = TYPE_ORDER.filter((type) => (period.types[type] ?? []).length > 0);

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {period.debut === period.fin
          ? t("periodDay", { date: date(period.debut) })
          : t("periodWeek", { from: date(period.debut), to: date(period.fin) })}
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {types.map((type) => (
          <Card key={type} className="rounded-2xl border border-primary/5 bg-card/50 shadow-xs">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">{tTags(`types.${type}`)}</CardTitle>
            </CardHeader>
            <CardContent>
              <DishList
                dishes={period.types[type].slice(0, PER_TYPE)}
                tags={false}
                value={(dish) =>
                  typeof dish.nb_restaurants === "number" ? t("restaurants", { count: dish.nb_restaurants }) : null
                }
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

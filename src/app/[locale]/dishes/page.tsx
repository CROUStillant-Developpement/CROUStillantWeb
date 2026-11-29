import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { getLast100Dishes, getTop100Dishes } from "@/services/stats-services";
import { getPopularDishes, getTopDishesByType } from "@/services/dish-service";
import DishesPage from "@/components/dishes/dishes-page";
import { PageContainer, PageHeader } from "@/components/page-layout";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("DishesPage");
  const locale = await getLocale();

  return buildPageMetadata({
    locale,
    path: "/dishes",
    title: t("seo.title"),
    description: t("seo.description"),
    keywords: t("seo.keywords"),
  });
}

export default async function Dishes() {
  const t = await getTranslations("DishesPage");

  // Independent requests, in parallel; each section is hidden if its own
  // request fails, instead of failing the whole page.
  const [top100, last100, topByType, today, week] = await Promise.all([
    getTop100Dishes(),
    getLast100Dishes(),
    getTopDishesByType(),
    getPopularDishes("jour"),
    getPopularDishes("semaine"),
  ]);

  return (
    <PageContainer>
      <PageHeader title={t("title")} badge={t("description")} />

      <DishesPage
        top100Dishes={top100.success ? top100.data : null}
        last100Dishes={last100.success ? last100.data : null}
        topByType={topByType.success ? topByType.data : null}
        popularToday={today.success ? today.data : null}
        popularWeek={week.success ? week.data : null}
      />
    </PageContainer>
  );
}

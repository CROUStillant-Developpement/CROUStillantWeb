"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { Restaurant, Menu, Repas, CategorieTriee } from "@/services/types";
import { fetchTodayMenuForScreen } from "@/actions/screen-actions";
import { useMenuEvents } from "@/hooks/useMenuEvents";
import { useTranslations, useLocale } from "next-intl";
import { ArrowRight, Info, RefreshCw, Monitor, UtensilsCrossed } from "lucide-react";
import { getDishName, isInfoLine, isNoise } from "@/lib/dish-tags";
import { MEAL_ICONS } from "@/lib/meal-icons";
import { cn } from "@/lib/utils";

const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes
const EVENT_REFRESH_DELAY = 2000; // 2 seconds
const SCROLL_SPEED = 0.5; // px per frame (~36px/s at 60fps)
const SCROLL_PAUSE_MS = 2500; // pause at bottom before looping

interface ScreenPageProps {
  restaurant: Restaurant;
  initialMenu: Menu | null;
}

function MealColumn({ repas, title }: { repas: Repas; title: string }) {
  const Icon = MEAL_ICONS[repas.type];
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let frame: number;
    let paused = false;
    let pauseTimeout: ReturnType<typeof setTimeout>;
    // Accumulate sub-pixel scroll so fractional speeds aren't lost to integer rounding
    let remainder = 0;

    const tick = () => {
      if (!paused && el.clientHeight > 0 && el.scrollHeight > el.clientHeight) {
        remainder += SCROLL_SPEED;
        const step = Math.floor(remainder);
        if (step >= 1) {
          el.scrollTop += step;
          remainder -= step;
        }

        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 1) {
          paused = true;
          remainder = 0;
          pauseTimeout = setTimeout(() => {
            el.scrollTop = 0;
            paused = false;
          }, SCROLL_PAUSE_MS);
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(pauseTimeout);
    };
  }, []);

  const sortedCategories = [...repas.categories].sort(
    (a, b) =>
      ((a as CategorieTriee).ordre ?? 0) - ((b as CategorieTriee).ordre ?? 0)
  );

  return (
    <div className="flex flex-col min-h-0 rounded-2xl border border-primary/5 bg-card/50 shadow-xs overflow-hidden">
      <div className="px-8 py-5 border-b border-primary/5 shrink-0">
        <h2 className="text-4xl font-extrabold tracking-tight flex items-center gap-4 text-foreground">
          <span className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0">
            <Icon className="h-10 w-10" aria-hidden="true" />
          </span>
          <span className="truncate">{title}</span>
        </h2>
      </div>
      {/* Wrapper gives the scroll container an explicit height via absolute positioning */}
      <div className="flex-1 min-h-0 relative">
        <div
          ref={scrollRef}
          className="absolute inset-0 overflow-y-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-6 py-6"
        >
          <div className="space-y-4">
            {sortedCategories.map((category) => {
              const sortedPlats = [...category.plats]
                .filter((plat) => !isNoise(plat))
                .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0));
              return (
                <div
                  key={category.code}
                  className="rounded-xl border border-border/20 bg-background/50 px-5 py-4"
                >
                  <h3 className="text-2xl font-bold text-foreground mb-4 first-letter:uppercase">
                    {category.libelle}
                  </h3>
                  <ul className="space-y-3">
                    {sortedPlats.map((plat, i) =>
                      isInfoLine(plat) ? (
                        <li
                          key={i}
                          className="flex items-start gap-3 rounded-xl bg-muted/50 px-4 py-2 text-xl italic leading-snug text-muted-foreground"
                        >
                          <Info className="h-6 w-6 mt-0.5 shrink-0" aria-hidden="true" />
                          <span className="first-letter:uppercase">{getDishName(plat)}</span>
                        </li>
                      ) : (
                        <li
                          key={i}
                          className="flex items-start gap-4 text-2xl font-medium leading-snug text-foreground/90"
                        >
                          <span className="mt-1 shrink-0 rounded-full bg-primary/10 p-1 text-primary">
                            <ArrowRight className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="first-letter:uppercase">{getDishName(plat)}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
        {/* Gradient sibling — outside the scroll container so it doesn't affect scrollHeight */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-card to-transparent pointer-events-none z-10" />
      </div>
    </div>
  );
}

export default function ScreenPage({
  restaurant,
  initialMenu,
}: ScreenPageProps) {
  const t = useTranslations("ScreenPage");
  const locale = useLocale();

  const [menu, setMenu] = useState<Menu | null>(initialMenu);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [now, setNow] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTooSmall, setIsTooSmall] = useState(false);

  useEffect(() => {
    const check = () => setIsTooSmall(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Live clock — tick every second
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  // Refresh menu data every 5 minutes
  const refresh = useCallback(async (fresh: boolean = false) => {
    setIsRefreshing(true);
    try {
      const todayMenu = await fetchTodayMenuForScreen(restaurant.code, fresh);
      setMenu(todayMenu);
      setLastUpdated(new Date());
    } finally {
      setIsRefreshing(false);
    }
  }, [restaurant.code]);

  useEffect(() => {
    const interval = setInterval(() => refresh(), REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [refresh]);

  // ...and as soon as the API reports a change. The interval above stays as a
  // fallback (it is also what moves the screen on to the next day's menu).
  // Changes arrive as a burst of events: wait for it to settle, refresh once.
  const eventTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useMenuEvents({
    codes: [restaurant.code],
    onEvent: () => {
      if (eventTimer.current) clearTimeout(eventTimer.current);
      eventTimer.current = setTimeout(() => refresh(true), EVENT_REFRESH_DELAY);
    },
  });
  useEffect(() => () => {
    if (eventTimer.current) clearTimeout(eventTimer.current);
  }, []);

  const breakfast = menu?.repas.find((r) => r.type === "matin") ?? null;
  const lunch = menu?.repas.find((r) => r.type === "midi") ?? null;
  const dinner = menu?.repas.find((r) => r.type === "soir") ?? null;

  const meals = [
    breakfast && { repas: breakfast, title: t("breakfast") },
    lunch && { repas: lunch, title: t("lunch") },
    dinner && { repas: dinner, title: t("dinner") },
  ].filter(Boolean) as { repas: Repas; title: string }[];

  const timeStr = now.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });

  const dateStr = now.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const lastUpdatedStr = lastUpdated.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    // fixed inset-0 z-50 takes over the full viewport, bypassing the locale layout's header/footer
    <div className="fixed inset-0 z-50 bg-background text-foreground flex flex-col overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none">
      {/* ── Too-small overlay ── */}
      {isTooSmall && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background/95 backdrop-blur-sm text-center px-8">
          <div className="p-4 rounded-2xl bg-primary/10 text-primary">
            <Monitor className="h-12 w-12" aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold">{t("tooSmall.title")}</p>
          <p className="text-base text-muted-foreground max-w-xs leading-relaxed">{t("tooSmall.description")}</p>
        </div>
      )}

      {/* ── Header ── */}
      <header className="relative shrink-0 px-10 py-6 flex items-center justify-between gap-10 border-b border-primary/5 bg-card/50 overflow-hidden">
        {/* Same soft glow as the site's page headers */}
        <div
          className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative min-w-0 flex items-center gap-6">
          <Image
            src="/logo.png"
            width={88}
            height={88}
            alt="CROUStillant"
            priority
            className="shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-5xl font-black tracking-tight leading-none truncate">
              {restaurant.nom}
            </h1>
            <div className="mt-3 flex items-center gap-4 text-2xl text-muted-foreground">
              <span className="truncate">{restaurant.zone}</span>
              <span
                className={cn(
                  "shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-1 text-xl font-semibold ring-1 ring-inset",
                  restaurant.ouvert
                    ? "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400"
                    : "bg-destructive/10 text-destructive ring-destructive/20"
                )}
              >
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    restaurant.ouvert ? "bg-emerald-500" : "bg-destructive"
                  )}
                />
                {restaurant.ouvert ? t("open") : t("closed")}
              </span>
            </div>
          </div>
        </div>

        <div className="relative text-right shrink-0 flex flex-col items-end">
          <div className="text-7xl font-black tabular-nums leading-none tracking-tight">
            {timeStr}
          </div>
          <div className="text-xl text-muted-foreground first-letter:uppercase mt-3">
            {dateStr}
          </div>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="flex-1 min-h-0 p-6">
        {meals.length > 0 ? (
          <div
            className="h-full grid gap-6"
            style={{ gridTemplateColumns: `repeat(${meals.length}, minmax(0, 1fr))` }}
          >
            {meals.map((meal) => (
              <MealColumn key={meal.repas.type} {...meal} />
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-6 text-center">
            <span className="p-6 rounded-2xl bg-primary/10 text-primary">
              <UtensilsCrossed className="h-24 w-24" aria-hidden="true" />
            </span>
            <p className="text-4xl font-bold">{t("noMenuToday")}</p>
            <p className="text-2xl text-muted-foreground">{t("noMenuDescription")}</p>
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="shrink-0 px-10 py-4 flex items-center justify-between border-t border-primary/5 bg-card/50">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" width={32} height={32} alt="" aria-hidden="true" />
          <span className="text-lg font-bold">CROUStillant</span>
          <span className="text-lg text-muted-foreground">croustillant.menu</span>
        </div>
        <div className="flex items-center gap-6 text-lg text-muted-foreground">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "h-3 w-3 rounded-full shrink-0 animate-pulse",
                isRefreshing ? "bg-amber-400" : "bg-emerald-500"
              )}
            />
            {t("live")}
          </span>
          <span className="flex items-center gap-2">
            <RefreshCw
              className={cn("h-5 w-5 shrink-0", isRefreshing && "animate-spin")}
              aria-hidden="true"
            />
            {t("lastUpdated", { time: lastUpdatedStr })}
          </span>
        </div>
      </footer>
    </div>
  );
}

"use client";

import SettingCard from "@/components/settings/setting-card";
import InstallAppCard from "@/components/settings/install-app-card";
import { PageContainer, PageHeader } from "@/components/page-layout";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { startTransition, useEffect, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { Link } from "@/i18n/routing";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TriangleAlert, Trash2, Palette, Languages, Cog, Star, MapPin, Eye, ScrollText, Sparkles, Contrast, ZapOff, Rows3, Type, BookOpen, Utensils, Bell, X, ChartNoAxesColumn } from "lucide-react";
import { notificationsSupported } from "@/lib/dish-notifications";
import { setAnalyticsOptOut, useAnalyticsOptOut } from "@/lib/analytics-opt-out";
import { useUserPreferences } from "@/store/userPreferencesStore";
import { useIframeBuilderStore } from "@/store/iframeBuilderStore";
import { getRegions } from "@/services/region-service";
import { Region } from "@/services/types";
import { useTranslations, useLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/routing";
import { useUmami } from "next-umami";

export default function SettingsPage() {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [regions, setRegions] = useState<Region[]>([]);

  const t = useTranslations("SettingsPage");
  const umami = useUmami();

  const { toast } = useToast();
  const { setTheme, theme, systemTheme } = useTheme();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const {
    favourites,
    clearUserPreferences,
    setStarredFav,
    starredFav,
    setfavouriteRegion,
    favouriteRegion,
    display,
    dislexicFont,
    toggleDislexicFont,
    seasonalParticles,
    toggleSeasonalParticles,
    highContrast,
    toggleHighContrast,
    reducedMotion,
    toggleReducedMotion,
    readingSpacing,
    toggleReadingSpacing,
    textSize,
    setTextSize,
    followedDishes,
    toggleFollowedDish,
    dishNotifications,
    setDishNotifications,
  } = useUserPreferences();

  const builderStore = useIframeBuilderStore();
  const analyticsOptedOut = useAnalyticsOptOut();

  const localData = useMemo(() => ({
    preferences: {
      favourites, starredFav, followedDishes, dishNotifications, favouriteRegion, display,
      dislexicFont, seasonalParticles,
      highContrast, reducedMotion, readingSpacing, textSize, theme, locale,
    },
    widgetBuilder: {
      restaurantCode: builderStore.restaurantCode,
      theme: builderStore.theme,
      color: `#${builderStore.color}`,
      font: builderStore.font,
      lang: builderStore.lang,
      meals: builderStore.meals,
      width: builderStore.width,
      height: builderStore.height,
      blocks: builderStore.blocks.filter((b) => b.enabled).map((b) => b.id),
    },
  }), [favourites, starredFav, followedDishes, dishNotifications, favouriteRegion, display, dislexicFont, seasonalParticles,
       highContrast, reducedMotion, readingSpacing, textSize, theme, locale,
       builderStore.restaurantCode, builderStore.theme, builderStore.color, builderStore.font,
       builderStore.lang, builderStore.meals, builderStore.width, builderStore.height, builderStore.blocks]);

  const handleDishNotificationsChange = async (checked: boolean) => {
    if (!checked) {
      setDishNotifications(false);
      umami.event("Settings.Behavior.DishNotifications", { enabled: "false" });
      toast({
        title: t("dishNotifications.successTitle"),
        description: t("dishNotifications.successDisabled"),
      });
      return;
    }

    if (!notificationsSupported()) {
      toast({
        title: t("dishNotifications.unsupportedTitle"),
        description: t("dishNotifications.unsupportedDescription"),
        variant: "destructive",
      });
      return;
    }

    // Asked here, on the user's own click: browsers ignore or penalise
    // permission prompts that appear out of nowhere.
    const permission =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();

    if (permission !== "granted") {
      toast({
        title: t("dishNotifications.deniedTitle"),
        description: t("dishNotifications.deniedDescription"),
        variant: "destructive",
      });
      return;
    }

    setDishNotifications(true);
    umami.event("Settings.Behavior.DishNotifications", { enabled: "true" });
    toast({
      title: t("dishNotifications.successTitle"),
      description: t("dishNotifications.successEnabled"),
    });
  };

  const handleSeasonalParticlesChange = (checked: boolean) => {
    if (checked !== seasonalParticles) toggleSeasonalParticles();
    umami.event("Settings.Appearance.SeasonalParticles", { enabled: String(checked) });
    toast({
      title: t("seasonal.successTitle"),
      description: checked ? t("seasonal.successEnabled") : t("seasonal.successDisabled"),
    });
  };

  const handleDislexicFontChange = (checked: boolean) => {
    if (checked !== dislexicFont) toggleDislexicFont();
    umami.event("Accessibility.ToggleDislexicFont", { enabled: String(checked), source: "settings" });
    toast({
      title: t("accessibility.dislexicFont.successTitle"),
      description: checked
        ? t("accessibility.dislexicFont.successEnabled")
        : t("accessibility.dislexicFont.successDisabled"),
    });
  };

  const handleHighContrastChange = (checked: boolean) => {
    if (checked !== highContrast) toggleHighContrast();
    umami.event("Accessibility.ToggleHighContrast", { enabled: String(checked), source: "settings" });
    toast({
      title: t("accessibility.highContrast.successTitle"),
      description: checked
        ? t("accessibility.highContrast.successEnabled")
        : t("accessibility.highContrast.successDisabled"),
    });
  };

  const handleReducedMotionChange = (checked: boolean) => {
    if (checked !== reducedMotion) toggleReducedMotion();
    umami.event("Accessibility.ToggleReducedMotion", { enabled: String(checked), source: "settings" });
    toast({
      title: t("accessibility.reducedMotion.successTitle"),
      description: checked
        ? t("accessibility.reducedMotion.successEnabled")
        : t("accessibility.reducedMotion.successDisabled"),
    });
  };

  const handleReadingSpacingChange = (checked: boolean) => {
    if (checked !== readingSpacing) toggleReadingSpacing();
    umami.event("Accessibility.ToggleReadingSpacing", { enabled: String(checked), source: "settings" });
    toast({
      title: t("accessibility.readingSpacing.successTitle"),
      description: checked
        ? t("accessibility.readingSpacing.successEnabled")
        : t("accessibility.readingSpacing.successDisabled"),
    });
  };

  const handleTextSizeChange = (value: string) => {
    setTextSize(value as "normal" | "large" | "x-large");
    umami.event("Accessibility.SetTextSize", { size: value, source: "settings" });
    toast({
      title: t("accessibility.textSize.successTitle"),
      description: t("accessibility.textSize.successDescription"),
    });
  };

  // The Umami tracker reads the opt-out flag on every send, so the event must
  // go out while tracking is still on: before opting out, after opting back in.
  const handleAnalyticsChange = (enabled: boolean) => {
    if (enabled) {
      setAnalyticsOptOut(false);
      umami.event("Settings.Personal.Analytics", { enabled: "true" });
    } else {
      umami.event("Settings.Personal.Analytics", { enabled: "false" });
      setAnalyticsOptOut(true);
    }
    toast({
      title: t("personal.analyticsSuccessTitle"),
      description: enabled
        ? t("personal.analyticsSuccessEnabled")
        : t("personal.analyticsSuccessDisabled"),
    });
  };

  const handleClearfavourites = () => {
    clearUserPreferences();
    builderStore.reset();
    setPopoverOpen(false);
    toast({
      title: t("personal.deleteDataSuccessTitle"),
      description: t("personal.deleteDataSuccessDescription"),
    });
  };

  const handleThemeChange = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
    toast({
      title: t("theme.successTitle"),
      description: checked ? t("theme.successDark") : t("theme.successLight"),
    });
  };

  const handleLocaleChange = (value: string) => {
    startTransition(() => {
      router.replace({ pathname }, { locale: value });
    });

    toast({
      title: t("language.successTitle"),
      description: t("language.successDescription"),
    });
  };

  useEffect(() => {
    getRegions().then((res) => {
      if (res.success) {
        res.data.sort((a, b) => a.libelle.localeCompare(b.libelle));
        res.data.unshift({
          code: -1,
          libelle: t("favourites.regionSelectAll"),
        });
        setRegions(res.data);
      }
    });
  }, []);

  return (
    <PageContainer>
      <PageHeader title={t("title")} badge={t("subtitle", { fallback: "Preferences & Personalization" })} />

      <div className="space-y-12">
        <SettingCard title={t("appearanceTitle")}>
          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Palette className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("theme.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("theme.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={
                  theme === "system" ? systemTheme === "dark" : theme === "dark"
                }
                onCheckedChange={handleThemeChange}
                className="scale-110"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("seasonal.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("seasonal.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={seasonalParticles}
                onCheckedChange={handleSeasonalParticlesChange}
                className="scale-110"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Languages className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("language.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("language.description")}
                </p>
              </div>
            </div>
            <Select defaultValue={locale} onValueChange={handleLocaleChange}>
              <SelectTrigger className="w-full h-12 rounded-2xl bg-background border-border/50 shadow-xs text-base font-medium">
                <SelectValue placeholder={t("favourites.selectPlaceholder")} />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50">
                {routing.locales.map((cur) => (
                  <SelectItem key={cur} value={cur} className="rounded-xl my-1 mx-2">
                    {t(`language.${cur}`, { locale: cur })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </SettingCard>

        <SettingCard title={t("accessibilityTitle")}>
          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("accessibility.dislexicFont.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("accessibility.dislexicFont.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={dislexicFont}
                onCheckedChange={handleDislexicFontChange}
                className="scale-110"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Contrast className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("accessibility.highContrast.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("accessibility.highContrast.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={highContrast}
                onCheckedChange={handleHighContrastChange}
                className="scale-110"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <ZapOff className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("accessibility.reducedMotion.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("accessibility.reducedMotion.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={reducedMotion}
                onCheckedChange={handleReducedMotionChange}
                className="scale-110"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Rows3 className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("accessibility.readingSpacing.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("accessibility.readingSpacing.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={readingSpacing}
                onCheckedChange={handleReadingSpacingChange}
                className="scale-110"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Type className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">{t("accessibility.textSize.title")}</p>
                <p className="text-sm text-muted-foreground">
                  {t("accessibility.textSize.description")}
                </p>
              </div>
            </div>
            <Select value={textSize} onValueChange={handleTextSizeChange}>
              <SelectTrigger className="w-full h-12 rounded-2xl bg-background border-border/50 shadow-xs text-base font-medium">
                <SelectValue placeholder={t("favourites.selectPlaceholder")} />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50">
                <SelectItem value="normal" className="rounded-xl my-1 mx-2">
                  {t("accessibility.textSize.normal")}
                </SelectItem>
                <SelectItem value="large" className="rounded-xl my-1 mx-2">
                  {t("accessibility.textSize.large")}
                </SelectItem>
                <SelectItem value="x-large" className="rounded-xl my-1 mx-2">
                  {t("accessibility.textSize.xlarge")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </SettingCard>

        <SettingCard title={t("behaviorTitle")}>
          {favourites.length === 0 && (
            <Alert variant="destructive" className="col-span-full rounded-2xl border-destructive/20 bg-destructive/5 py-6 px-6 w-full hover:bg-destructive/10 transition-colors">
              <TriangleAlert className="h-5 w-5 ml-2 mt-3" />
              <AlertTitle className="font-black text-lg ml-2">{t("favourites.nofavouritesTitle")}</AlertTitle>
              <AlertDescription className="ml-2 text-base opacity-90">
                {t.rich("favourites.nofavouritesDescription", {
                  restaurants: (chunks) => (
                    <Link href="/restaurants" className="underline font-black decoration-2 underline-offset-4 hover:text-primary transition-colors">
                      {chunks}
                    </Link>
                  ),
                })}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Star className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">
                  {t("favourites.starredTitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("favourites.starredDescription")}
                </p>
              </div>
            </div>
            <Select
              onValueChange={(value) => {
                const favourite = favourites.find((f) => f.code === +value);
                if (favourite && starredFav?.code === favourite.code) {
                  return;
                }
                if (favourite) {
                  setStarredFav(favourite);
                  toast({
                    title: t("favourites.starredSuccessTitle"),
                    description: t("favourites.starredSuccessDescription"),
                  });
                }
              }}
              disabled={favourites.length === 0}
              defaultValue={starredFav?.code.toString()}
            >
              <SelectTrigger className="w-full h-12 rounded-2xl bg-background border-border/50 shadow-xs text-base font-medium">
                <SelectValue
                  placeholder={
                    starredFav?.name || t("favourites.starredSelectPlaceholder")
                  }
                />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50">
                {favourites.map((favourite) => (
                  <SelectItem
                    key={favourite.code}
                    value={favourite.code.toString()}
                    className="rounded-xl my-1 mx-2"
                  >
                    {favourite.name.trim()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">
                  {t("favourites.regionTitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("favourites.regionDescription")}
                </p>
              </div>
            </div>
            <Select
              onValueChange={(value) => {
                const region = regions.find((r) => r.code === +value);
                if (region && favouriteRegion?.code === region.code) {
                  return;
                }
                if (region) {
                  setfavouriteRegion(region);
                  toast({
                    title: t("favourites.regionEditSuccessTitle"),
                    description: t("favourites.regionEditSuccessDescription"),
                  });
                }
              }}
              disabled={regions.length === 0}
              defaultValue={favouriteRegion?.code.toString()}
              value={favouriteRegion?.code.toString()}
            >
              <SelectTrigger className="w-full h-12 rounded-2xl bg-background border-border/50 shadow-xs text-base font-medium">
                <SelectValue
                  placeholder={
                    favouriteRegion?.libelle ||
                    t("favourites.regionSelectPlaceholder")
                  }
                />
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-border/50 max-h-80">
                {regions.map((region) => (
                  <SelectItem key={region.code} value={region.code.toString()} className="rounded-xl my-1 mx-2">
                    {region.libelle.trim()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Utensils className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">
                  {t("followedDishes.title")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("followedDishes.description")}
                </p>
              </div>
            </div>
            {followedDishes.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">
                {t("followedDishes.empty")}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {followedDishes.map((dish) => (
                  <li
                    key={dish.code}
                    className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary text-sm font-semibold pl-3 pr-1 py-1"
                  >
                    <span className="wrap-break-word first-letter:uppercase">{dish.libelle}</span>
                    <button
                      type="button"
                      aria-label={t("followedDishes.remove", { dish: dish.libelle })}
                      title={t("followedDishes.remove", { dish: dish.libelle })}
                      className="rounded-full p-1 hover:bg-primary/20 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => {
                        toggleFollowedDish(dish.code, dish.libelle);
                        umami.event("Dish.Unfollow", { source: "settings" });
                      }}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col justify-between gap-4 h-full rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-none">
                  {t("dishNotifications.title")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("dishNotifications.description")}
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Switch
                checked={dishNotifications}
                onCheckedChange={handleDishNotificationsChange}
                aria-label={t("dishNotifications.title")}
                className="scale-110"
              />
            </div>
          </div>
        </SettingCard>

        <SettingCard title={t("appTitle")}>
          <InstallAppCard />
        </SettingCard>

        <SettingCard title={t("personalTitle")}>
          <div className="col-span-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <ChartNoAxesColumn className="h-5 w-5 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-snug">
                  {t("personal.analyticsTitle")}
                </p>
                <p className="text-sm text-muted-foreground max-w-2xl">
                  {t("personal.analyticsDescription")}{" "}
                  <Link
                    href="/legal#privacy"
                    className="font-bold underline underline-offset-4 decoration-primary/30 hover:decoration-primary"
                  >
                    {t("personal.analyticsLink")}
                  </Link>
                </p>
              </div>
            </div>
            <div className="flex justify-end shrink-0">
              <Switch
                checked={!analyticsOptedOut}
                onCheckedChange={handleAnalyticsChange}
                aria-label={t("personal.analyticsTitle")}
                className="scale-110"
              />
            </div>
          </div>

          <div className="col-span-full space-y-6 flex flex-col rounded-2xl border border-primary/5 bg-card/50 hover:bg-card hover:border-primary/20 transition-all duration-300 group shadow-xs p-6 w-full">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                <Cog className="h-6 w-6 text-primary" />
              </div>
              <div className="space-y-1 text-left">
                <p className="font-black text-lg sm:text-xl text-foreground leading-snug wrap-break-word">
                  {t("personal.viewDataTitle")} & {t("personal.deleteDataTitle").toLowerCase()}
                </p>
                <p className="text-sm text-muted-foreground max-w-2xl">
                  {t("personal.viewDataDescription")} {t("personal.deleteDataDescription")}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="lg"
                    className="flex-1 h-14 rounded-2xl font-black text-lg shadow-xs hover:bg-primary/5 hover:text-primary transition-all group"
                    onClick={() => {
                      umami.event("Settings.Personal.ViewData");
                    }}
                  >
                    <Eye className="mr-3 h-5 w-5 transition-transform group-hover:scale-110" />
                    {t("personal.viewDataButton")}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl w-[calc(100vw-2rem)] rounded-3xl p-0 border-border/50 overflow-hidden shadow-2xl backdrop-blur-xl">
                  <DialogHeader className="p-4 sm:p-8 pb-4 bg-secondary/20">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-xl bg-primary/10">
                        <ScrollText className="h-5 w-5 text-primary" />
                      </div>
                      <DialogTitle className="font-black text-2xl tracking-tight">
                        {t("personal.viewDataTitle")}
                      </DialogTitle>
                    </div>
                    <DialogDescription className="text-base">
                      {t("personal.viewDataDescription")}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="p-4 sm:p-8 pt-4">
                    <div className="rounded-2xl bg-muted/50 border border-border/50 p-6 font-mono text-sm overflow-auto max-h-[60vh] custom-scrollbar">
                      <pre className="text-foreground/90 whitespace-pre-wrap break-all">
                        {JSON.stringify(localData, null, 2)}
                      </pre>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="destructive"
                    size="lg"
                    className="flex-1 h-14 rounded-2xl font-black text-lg shadow-lg shadow-destructive/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                    onClick={() => {
                      umami.event("Settings.Personal.DeleteData");
                    }}
                  >
                    <Trash2 className="mr-3 h-5 w-5" />
                    {t("personal.deleteDataButton")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[calc(100vw-2rem)] sm:w-96 rounded-3xl p-6 border-destructive/30 shadow-2xl backdrop-blur-xl">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <p className="font-black text-xl text-foreground leading-tight">{t("personal.deleteDataConfirmTitle")}</p>
                      <p className="text-sm text-muted-foreground">{t("personal.deleteDataConfirmDescription")}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-end gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 rounded-2xl h-12 font-bold hover:bg-secondary/50"
                        onClick={() => {
                          setPopoverOpen(false);
                          umami.event("Settings.Personal.DeleteData.Cancel");
                        }}
                      >
                        {t("personal.deleteDataConfirmNo")}
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1 rounded-2xl h-12 font-black shadow-lg shadow-destructive/20"
                        onClick={() => {
                          handleClearfavourites();
                          umami.event("Settings.Personal.DeleteData.Confirm");
                        }}
                      >
                        {t("personal.deleteDataConfirmYes")}
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </SettingCard>
      </div>
    </PageContainer>
  );
}

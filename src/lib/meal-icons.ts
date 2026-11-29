import { Croissant, Soup, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { CalendarMeal } from "@/lib/calendar";

/**
 * Icon shown next to each meal's title. SVG icons rather than emojis: kiosk
 * screens and older systems often lack a colour emoji font.
 */
export const MEAL_ICONS: Record<CalendarMeal, LucideIcon> = {
  matin: Croissant,
  midi: UtensilsCrossed,
  soir: Soup,
};

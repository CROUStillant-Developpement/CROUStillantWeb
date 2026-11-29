"use server";

import {
  ApiResult,
  Plat,
  PlatCanonique,
  PlatCanoniqueStats,
  PlatsParType,
  PlatsPopulaires,
  TypePlatListe,
} from "./types";
import { apiRequest } from "./api-request";

/**
 * Fetches a canonical dish and a few of the raw labels naming it.
 *
 * @param code - The canonical dish identifier.
 */
export async function getCanonicalDish(code: number): Promise<ApiResult<PlatCanonique>> {
  return await apiRequest<PlatCanonique>({
    endpoint: `plats/canoniques/${code}`,
    method: "GET",
  });
}

/**
 * Fetches where and when a canonical dish is served.
 *
 * @param code - The canonical dish identifier.
 */
export async function getCanonicalDishStats(code: number): Promise<ApiResult<PlatCanoniqueStats>> {
  return await apiRequest<PlatCanoniqueStats>({
    endpoint: `plats/canoniques/${code}/stats`,
    method: "GET",
  });
}

/**
 * Searches the canonical dishes (accents, case, plurals and small words are ignored).
 *
 * @param query - The text typed by the user (2 to 100 characters).
 * @param type - Only this dish type.
 * @param vegetarian - Only dishes announced vegetarian.
 */
export async function searchDishes(
  query: string,
  type: TypePlatListe | null = null,
  vegetarian = false
): Promise<ApiResult<Plat[]>> {
  const params = new URLSearchParams({ q: query.trim().slice(0, 100), limite: "30" });
  if (type) params.set("type", type);
  if (vegetarian) params.set("vegetarien", "true");
  return await apiRequest<Plat[]>({
    endpoint: `plats/recherche?${params.toString()}`,
    method: "GET",
    cacheDuration: 600000, // 10 minutes in milliseconds
  });
}

/**
 * Fetches the 20 most served canonical dishes of each type.
 */
export async function getTopDishesByType(): Promise<ApiResult<PlatsParType>> {
  return await apiRequest<PlatsParType>({
    endpoint: "plats/top/types",
    method: "GET",
    cacheDuration: 3600000, // 1 hour in milliseconds
  });
}

/**
 * Fetches the dishes served in the most restaurants today or this week, per type.
 *
 * @param periode - "jour" (today) or "semaine" (current week, Monday to Sunday).
 */
export async function getPopularDishes(periode: "jour" | "semaine"): Promise<ApiResult<PlatsPopulaires>> {
  return await apiRequest<PlatsPopulaires>({
    endpoint: `plats/populaires?periode=${periode}`,
    method: "GET",
    cacheDuration: 900000, // 15 minutes in milliseconds
  });
}

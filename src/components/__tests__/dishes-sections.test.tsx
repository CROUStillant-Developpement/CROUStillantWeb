import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type React from "react";
import messages from "../../../messages/fr.json";
import PopularDishes from "@/components/dishes/popular-dishes";
import TopDishesByType from "@/components/dishes/top-dishes-by-type";
import DishSearch from "@/components/dishes/dish-search";
import type { PlatsParType, PlatsPopulaires } from "@/services/types";

vi.mock("@/i18n/routing", () => ({
  Link: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

const searchDishes = vi.fn();
vi.mock("@/services/dish-service", () => ({
  searchDishes: (...args: unknown[]) => searchDishes(...args),
}));

function emptyTypes(): PlatsParType {
  return { ENTREE: [], PLAT: [], ACCOMPAGNEMENT: [], DESSERT: [], FROMAGE: [], BOISSON: [], FORMULE: [] };
}

function period(periode: "jour" | "semaine", types: Partial<PlatsParType>): PlatsPopulaires {
  return { periode, debut: "23-11-2026", fin: periode === "jour" ? "23-11-2026" : "29-11-2026", types: { ...emptyTypes(), ...types } };
}

function wrap(ui: React.ReactNode) {
  return render(
    <NextIntlClientProvider locale="fr" messages={messages}>
      {ui}
    </NextIntlClientProvider>
  );
}

describe("PopularDishes", () => {
  it("opens on the week when nothing is published for today", () => {
    wrap(
      <PopularDishes
        today={period("jour", {})}
        week={period("semaine", { PLAT: [{ code: "1", libelle: "Ratatouille", type: "PLAT", nb_restaurants: 50 }] })}
      />
    );
    expect(screen.getByRole("tab", { name: "Cette semaine" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /Ratatouille/ })).toHaveAttribute("href", "/dishes/ratatouille-d1");
    expect(screen.getByText("50 restaurants")).toBeInTheDocument();
  });

  it("renders nothing without any dish", () => {
    const { container } = wrap(<PopularDishes today={null} week={period("semaine", {})} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("TopDishesByType", () => {
  it("opens on the mains and links each dish to its page", () => {
    wrap(
      <TopDishesByType
        dishes={{
          ...emptyTypes(),
          PLAT: [{ code: "7", libelle: "Cordon bleu", type: "PLAT", total: 1200 }],
          DESSERT: [{ code: "2", libelle: "Fruits", type: "DESSERT", total: 9000 }],
        }}
      />
    );
    expect(screen.getByRole("tab", { name: "Plat" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("link", { name: /Cordon bleu/ })).toHaveAttribute("href", "/dishes/cordon-bleu-d7");
    expect(screen.queryByRole("tab", { name: "Fromage" })).not.toBeInTheDocument();
  });
});

describe("DishSearch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    searchDishes.mockReset();
  });

  it("searches after a pause and lists the results", async () => {
    searchDishes.mockResolvedValue({
      success: true,
      data: [{ code: "9", libelle: "Frites", type: "ACCOMPAGNEMENT", nb_libelles: 1554 }],
    });
    wrap(<DishSearch />);

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "frites" } });
    expect(searchDishes).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(searchDishes).toHaveBeenCalledWith("frites", null, false);
    expect(screen.getByRole("link", { name: /Frites/ })).toHaveAttribute("href", "/dishes/frites-d9");
    vi.useRealTimers();
  });

  it("does not search below two characters", async () => {
    wrap(<DishSearch />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "f" } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(searchDishes).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

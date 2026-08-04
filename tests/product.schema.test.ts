import { describe, it, expect } from "vitest";
import { productSchema } from "@/schemas/product.schema";

describe("productSchema", () => {
  it("accepte un article à prix fixe valide", () => {
    const result = productSchema.safeParse({ categoryId: 1, name: "Riz sauce graine", priceMode: "fixed", basePrice: 1500 });
    expect(result.success).toBe(true);
  });

  it("accepte un article à prix libre sans prix de base", () => {
    const result = productSchema.safeParse({ categoryId: 1, name: "Plat du jour", priceMode: "manual" });
    expect(result.success).toBe(true);
  });

  it("rejette un nom vide", () => {
    const result = productSchema.safeParse({ categoryId: 1, name: "", priceMode: "fixed", basePrice: 1000 });
    expect(result.success).toBe(false);
  });

  it("rejette une catégorie manquante", () => {
    const result = productSchema.safeParse({ name: "Test", priceMode: "fixed", basePrice: 1000 });
    expect(result.success).toBe(false);
  });
});

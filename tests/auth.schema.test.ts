import { describe, it, expect } from "vitest";
import { loginSchema } from "@/schemas/auth.schema";

describe("loginSchema", () => {
  it("accepte des identifiants valides", () => {
    const result = loginSchema.safeParse({ name: "Akinde", pin: "1234" });
    expect(result.success).toBe(true);
  });

  it("rejette un nom vide", () => {
    const result = loginSchema.safeParse({ name: "", pin: "1234" });
    expect(result.success).toBe(false);
  });

  it("rejette un PIN trop court", () => {
    const result = loginSchema.safeParse({ name: "Akinde", pin: "12" });
    expect(result.success).toBe(false);
  });
});

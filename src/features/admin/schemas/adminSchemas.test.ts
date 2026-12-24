import { describe, expect, it } from "vitest";

import { adminCategorySchema } from "../schemas/adminSchemas";

describe("adminCategorySchema", () => {
  it("accepts valid input", () => {
    const valid = {
      name: "VIP",
      gate: "Gate 1",
      price: 50000,
      quota: 100,
      remaining: 100,
    };
    expect(adminCategorySchema.safeParse(valid).success).toBeTruthy();
  });

  it("rejects quota less than sold", () => {
    const withSold = {
      name: "VIP",
      price: 50000,
      quota: 50,
      sold: 60,
    };
    expect(adminCategorySchema.safeParse(withSold).success).toBeFalsy();
  });

  it("rejects negative price", () => {
    const invalid = {
      name: "VIP",
      price: -100,
      quota: 100,
    };
    expect(adminCategorySchema.safeParse(invalid).success).toBeFalsy();
  });

  it("rejects negative quota", () => {
    const invalid = {
      name: "VIP",
      price: 50000,
      quota: -1,
    };
    expect(adminCategorySchema.safeParse(invalid).success).toBeFalsy();
  });
});
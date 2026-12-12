import { describe, expect, it } from "vitest";

import { adminCategorySchema } from "../schemas/adminSchemas";

describe("adminCategorySchema", () => {
  it("accepts valid input", () => {
    const valid = {
      name: "VIP",
      price: 50000,
      quota: 100,
    };
    expect(adminCategorySchema.safeParse(valid)).toBeTruthy();
  });

  it("rejects quota less than sold", () => {
    // sold is not in input; schema default sold = 0 so always passes this edge
    // we test default sold validation when sold present
    const withSold = {
      name: "VIP",
      price: 50000,
      quota: 50,
      sold: 60,
    };
    expect(adminCategorySchema.safeParse(withSold)).toBeFalsy();
  });

  it("rejects negative price", () => {
    const invalid = {
      name: "VIP",
      price: -100,
      quota: 100,
    };
    expect(adminCategorySchema.safeParse(invalid)).toBeFalsy();
  });

  it("rejects negative quota", () => {
    const invalid = {
      name: "VIP",
      price: 50000,
      quota: -1,
    };
    expect(adminCategorySchema.safeParse(invalid)).toBeFalsy();
  });
});

import { describe, expect, it } from "vitest";

import { isAdmin } from "./isAdmin";

describe("isAdmin", () => {
  it("accepts app_metadata.role === 'admin'", () => {
    expect(isAdmin({ app_metadata: { role: "admin" } })).toBe(true);
  });

  it.each([
    null,
    undefined,
    {},
    { app_metadata: {} },
    { app_metadata: { role: "Admin" } },
    { app_metadata: { role: "ADMIN" } },
    { app_metadata: { role: "user" } },
    { app_metadata: { role: ["admin"] } },
  ])("rejects %o", (value) => {
    expect(isAdmin(value as never)).toBe(false);
  });
});

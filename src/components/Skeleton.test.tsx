import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("renders a decorative div with the base pulse classes", () => {
    const { container } = render(<Skeleton />);
    const el = container.firstChild as HTMLElement;
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el.className).toContain("animate-pulse");
    expect(el.className).toContain("rounded-md");
    expect(el.className).toContain("bg-light-surface-container");
    expect(el.className).toContain("motion-reduce:animate-none");
  });

  it("merges a className prop with the base classes", () => {
    const { container } = render(<Skeleton className="h-4 w-48" />);
    const el = container.firstChild as HTMLElement;
    expect(el.className).toContain("h-4");
    expect(el.className).toContain("w-48");
    expect(el.className).toContain("animate-pulse");
  });
});

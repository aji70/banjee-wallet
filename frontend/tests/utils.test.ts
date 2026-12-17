import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("keeps text colour alongside the custom type scale", () => {
    expect(cn("text-primary-fg", "text-body")).toBe("text-primary-fg text-body");
    expect(cn("text-small", "text-body")).toBe("text-body");
  });
});

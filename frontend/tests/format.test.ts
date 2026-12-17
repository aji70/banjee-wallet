import { describe, expect, it } from "vitest";
import { formatNgn, formatUsdc, ngnToUsdc, truncateAddress } from "@/lib/format";

describe("format", () => {
  it("formats NGN", () => {
    expect(formatNgn(1000)).toContain("1,000");
  });

  it("formats USDC", () => {
    expect(formatUsdc(1.5)).toBe("1.50 USDC");
  });

  it("converts NGN to USDC", () => {
    expect(ngnToUsdc(1600, 1600)).toBe(1);
  });

  it("truncates addresses", () => {
    expect(truncateAddress("GDQNY3P67CGE3AO7WOFEM6GIWWDGSMYV4Y4H3V2L2G7VXYK3EXAMPLE")).toMatch(
      /^GDQNY3…/,
    );
  });
});

describe("amount drafts", () => {
  it("groups thousands and keeps decimals", async () => {
    const { formatAmountDraft } = await import("@/lib/format");
    expect(formatAmountDraft("25000.5")).toBe("25,000.5");
    expect(formatAmountDraft("1000.")).toBe("1,000.");
    expect(formatAmountDraft("")).toBe("");
  });

  it("sanitises typed input", async () => {
    const { parseAmountDraft } = await import("@/components/ui/amount-input");
    expect(parseAmountDraft("25,000.555")).toBe("25000.55");
    expect(parseAmountDraft("007")).toBe("7");
    expect(parseAmountDraft(".5")).toBe("0.5");
    expect(parseAmountDraft("1.2.3")).toBe("1.23");
    expect(parseAmountDraft("5000.50", 0)).toBe("5000");
  });
});

import { describe, expect, it } from "vitest";
import { buyQuote, sellQuote } from "@/lib/quotes";
import { parseUsdcRecipient } from "@/lib/recipient";
import { friendlyError } from "@/lib/errors";
import { ApiError } from "@/lib/api-client";

describe("quotes", () => {
  it("applies the flat sell fee after rounding, like WhatsApp", () => {
    expect(sellQuote(25, { sellRateNgn: 1547.5, sellFeeNgn: 100 })).toEqual({
      gross: 38688,
      fee: 100,
      payout: 38588,
    });
  });

  it("never quotes a negative payout", () => {
    expect(sellQuote(0.01, { sellRateNgn: 1500, sellFeeNgn: 100 }).payout).toBe(
      0,
    );
  });

  it("rounds USDC down for buys", () => {
    expect(buyQuote(10_000, { buyRateNgn: 1600 }).usdc).toBe(6.25);
    expect(buyQuote(1_000, { buyRateNgn: 1601 }).usdc).toBe(0.62);
  });
});

describe("USDC recipients", () => {
  it("detects Stellar and Celo addresses", () => {
    const g = `G${"A".repeat(55)}`;
    expect(parseUsdcRecipient(g)?.network).toBe("stellar");
    expect(parseUsdcRecipient(`0x${"a".repeat(40)}`)?.network).toBe("celo");
  });

  it("detects names, and rejects phone numbers like the chat does", () => {
    expect(parseUsdcRecipient("@chidi")).toMatchObject({
      kind: "name",
      value: "chidi",
    });
    expect(parseUsdcRecipient("mum")).toMatchObject({ kind: "name" });
    expect(parseUsdcRecipient("08012345678")).toBeNull();
    expect(parseUsdcRecipient("not valid!")).toBeNull();
  });
});

describe("friendly errors", () => {
  it("never leaks backend messages", () => {
    const err = new ApiError("PrismaClientKnownRequestError: P2002", 500, {});
    expect(friendlyError(err, "transfer")).not.toMatch(/prisma/i);
    expect(friendlyError(err, "transfer")).toMatch(/Check Activity/);
  });

  it("maps known codes", () => {
    const err = new ApiError("x", 422, {
      error: { code: "INSUFFICIENT_BALANCE" },
    });
    expect(friendlyError(err, "transfer")).toMatch(/enough balance/);
    expect(friendlyError(err, "send-usdc")).toMatch(/enough USDC/);
  });

  it("uses limit details when present", () => {
    const err = new ApiError("x", 422, {
      error: {
        code: "PAYOUT_AMOUNT_NOT_ALLOWED",
        details: { minimum: "100.00" },
      },
    });
    expect(friendlyError(err, "transfer")).toContain("100.00");
  });

  it("explains offline failures", () => {
    expect(friendlyError(new ApiError("x", 0), "load")).toMatch(/offline/);
    expect(friendlyError(new ApiError("x", 0), "transfer")).toMatch(
      /Check Activity/,
    );
  });
});

describe("weak PINs", () => {
  it("matches the backend rule", async () => {
    const { isWeakPin } = await import("@/lib/validation");
    for (const pin of [
      "0000",
      "1234",
      "4321",
      "2580",
      "3456",
      "98765",
      "112233",
    ]) {
      expect(isWeakPin(pin)).toBe(true);
    }
    for (const pin of ["4829", "13579", "2468", "907153"]) {
      expect(isWeakPin(pin)).toBe(false);
    }
  });
});

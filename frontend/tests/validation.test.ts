import { describe, expect, it } from "vitest";
import { newPinProblem, pinSchema, referralCodeSchema } from "@/lib/validation";

describe("newPinProblem", () => {
  it("accepts a 4-digit PIN that isn't guessable", () => {
    expect(newPinProblem("4829")).toBeNull();
  });

  it("rejects anything but exactly 4 digits", () => {
    expect(newPinProblem("123")).toMatch(/4 digits/);
    expect(newPinProblem("73920")).toMatch(/4 digits/);
    expect(newPinProblem("739205")).toMatch(/4 digits/);
  });

  it("rejects repeats and runs", () => {
    expect(newPinProblem("1111")).toMatch(/easy to guess/);
    expect(newPinProblem("1234")).toMatch(/easy to guess/);
    expect(newPinProblem("9876")).toMatch(/easy to guess/);
  });
});

describe("pinSchema", () => {
  it("still accepts an existing 5–6 digit PIN at log in", () => {
    expect(pinSchema.safeParse("4829").success).toBe(true);
    expect(pinSchema.safeParse("739205").success).toBe(true);
    expect(pinSchema.safeParse("123").success).toBe(false);
  });
});

describe("referralCodeSchema", () => {
  it("normalises what people type", () => {
    expect(referralCodeSchema.parse(" ada7-k2qf ")).toBe("ADA7K2QF");
  });

  it("allows it to be left blank", () => {
    expect(referralCodeSchema.parse("")).toBe("");
  });

  it("rejects a code that is too short", () => {
    expect(referralCodeSchema.safeParse("AB").success).toBe(false);
  });
});

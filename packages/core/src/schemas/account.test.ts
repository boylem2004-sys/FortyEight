import { describe, expect, it } from "vitest";
import {
  accountSyncStep,
  authErrorMessage,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
} from "./account";

const valid = { name: "Sam", email: "sam@example.com", password: "long enough" };

describe("signUpSchema", () => {
  it("accepts a name, email, and password", () => {
    expect(signUpSchema.parse(valid)).toEqual(valid);
  });

  it("trims and lowercases the email, but leaves the password alone", () => {
    const parsed = signUpSchema.parse({
      ...valid,
      email: "  Sam@Example.COM ",
      password: " Spaces Count ",
    });
    expect(parsed.email).toBe("sam@example.com");
    expect(parsed.password).toBe(" Spaces Count ");
  });

  it("rejects bad input", () => {
    expect(signUpSchema.safeParse({ ...valid, name: "  " }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...valid, email: "sam@" }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...valid, password: "short" }).success).toBe(false);
  });

  it("limits passwords by bytes, not letters", () => {
    expect(newPasswordSchema.safeParse("a".repeat(72)).success).toBe(true);
    expect(newPasswordSchema.safeParse("a".repeat(73)).success).toBe(false);
    expect(newPasswordSchema.safeParse("é".repeat(37)).success).toBe(false);
    expect(newPasswordSchema.safeParse("😀".repeat(18)).success).toBe(true);
    expect(newPasswordSchema.safeParse("😀".repeat(19)).success).toBe(false);
  });
});

describe("signInSchema", () => {
  it("lets any password through, so old short ones still work", () => {
    expect(signInSchema.safeParse({ email: valid.email, password: "x" }).success).toBe(true);
    expect(signInSchema.safeParse({ email: valid.email, password: "" }).success).toBe(false);
  });
});

describe("authErrorMessage", () => {
  it("explains known codes and stays vague about the rest", () => {
    expect(authErrorMessage("invalid_credentials")).toMatch(/don't match/);
    expect(authErrorMessage("user_already_exists")).toMatch(/Sign in instead/);
    expect(authErrorMessage("brand_new_code")).toBe(authErrorMessage(undefined));
  });
});

describe("accountSyncStep", () => {
  const step = (userId: string | null, ownerId: string | null, unsavedAnswers = false) =>
    accountSyncStep({ userId, ownerId, unsavedAnswers });

  it("removes an account's data once signed out", () => {
    expect(step(null, null, true)).toBe("none");
    expect(step(null, "ann", true)).toBe("clear");
  });

  it("keeps what was made before signing in", () => {
    expect(step("ann", null, true)).toBe("adopt");
  });

  it("never mixes two accounts, even with unsaved answers", () => {
    expect(step("bob", "ann", true)).toBe("switch");
    expect(step("bob", "ann", false)).toBe("switch");
  });

  it("saves changes made here, or else loads the account's", () => {
    expect(step("ann", "ann", true)).toBe("push");
    expect(step("ann", "ann", false)).toBe("pull");
  });
});

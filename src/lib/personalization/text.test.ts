import { describe, expect, it } from "vitest";
import { personalizeText } from "./text";

describe("personalizeText", () => {
  it("fills or removes the name", () => {
    expect(personalizeText({ heading: "Welcome back, {firstName}." }, "Ada").heading).toBe("Welcome back, Ada.");
    expect(personalizeText({ heading: "Welcome back, {firstName}." }, null).heading).toBe("Welcome back.");
  });
});

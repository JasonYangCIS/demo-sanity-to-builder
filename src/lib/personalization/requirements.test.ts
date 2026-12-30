import { describe, expect, it } from "vitest";
import { personalizationNeeds } from "./requirements";

describe("personalizationNeeds", () => {
  it("finds targeted attributes and the name token in nested blocks", () => {
    const container = {
      component: {
        name: "PersonalizationContainer",
        options: {
          variants: [
            {
              query: [{ property: "cart", operator: "is", value: "filled" }],
              blocks: [{ component: { name: "Hero", options: { heading: "Hi, {firstName}" } } }],
            },
          ],
        },
      },
    };
    const needs = personalizationNeeds({ data: { blocks: [{ children: [container] }] } });
    expect([...needs.attributes]).toEqual(["cart"]);
    expect(needs.firstName).toBe(true);
  });

  it("asks for nothing on plain content", () => {
    const needs = personalizationNeeds({ data: { blocks: [] } });
    expect(needs.attributes.size).toBe(0);
    expect(needs.firstName).toBe(false);
  });
});

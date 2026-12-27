import { describe, expect, it } from "vitest";
import { firstSentence, plainText } from "./text";

describe("firstSentence", () => {
  it("keeps only the first sentence", () => {
    expect(firstSentence("Lines up with live music. From $28 per person.")).toBe(
      "Lines up with live music.",
    );
  });

  it("returns single sentences unchanged, trimmed", () => {
    expect(firstSentence("  Free for the whole group. ")).toBe("Free for the whole group.");
    expect(firstSentence("")).toBe("");
  });

  it("does not stop at early abbreviations or decimals", () => {
    expect(firstSentence("St. Patrick's Day parade downtown. Go early.")).toBe(
      "St. Patrick's Day parade downtown.",
    );
    expect(firstSentence("Only 1.4 miles from the center of town. Free.")).toBe(
      "Only 1.4 miles from the center of town.",
    );
  });
});

describe("plainText", () => {
  it("drops tags and decodes entities", () => {
    expect(plainText("<b>Rock &amp; Roll</b>&nbsp;&#8217;n&#x27;  more")).toBe(
      "Rock & Roll ’n' more",
    );
    expect(plainText("5 &bogus; 6 &#0;")).toBe("5 &bogus; 6");
  });
});

import { describe, expect, it } from "vitest";
import { makeSuggestion } from "../test/factories";
import { addTicketDetails, readTicketPage, ticketPageUrl } from "./ticket-page";

const TZ = "America/New_York";
const page = (...blocks: unknown[]) =>
  blocks
    .map(
      (b) =>
        `<script type="application/ld+json">${typeof b === "string" ? b : JSON.stringify(b)}</script>`,
    )
    .join("");
const show = {
  "@type": "MusicEvent",
  startDate: "2026-12-28T20:30:00-05:00",
  offers: [{ price: "17.85" }, { lowPrice: 20, highPrice: 35 }],
};

describe("ticketPageUrl", () => {
  it("only reads sites on the list, without tracking codes", () => {
    expect(ticketPageUrl("https://dice.fm/event/abc?utm_source=x")).toBe(
      "https://dice.fm/event/abc",
    );
    for (const link of [
      "http://dice.fm/a",
      "https://www.tixr.com/a",
      "https://dice.fm.bad.com/a",
      "nope",
      null,
    ]) {
      expect(ticketPageUrl(link)).toBeNull();
    }
  });
});

describe("readTicketPage", () => {
  it("reads the time and price range, past broken blocks and nesting", () => {
    expect(readTicketPage(page("{broken", { "@graph": [show] }), "2026-12-28", TZ)).toEqual({
      startsAt: "2026-12-29T01:30:00.000Z",
      priceMinCents: 1785,
      priceMaxCents: 3500,
    });
  });

  it("ignores other nights, missing times, and pages with no data", () => {
    expect(readTicketPage(page(show), "2026-12-29", TZ)).toBeNull();
    expect(readTicketPage(page({ ...show, startDate: "2026-12-28" }), "2026-12-28", TZ)).toBeNull();
    expect(
      readTicketPage(page({ ...show, startDate: "2026-12-28T20:30:00" }), "2026-12-28", TZ),
    ).toBeNull();
    expect(readTicketPage("<html></html>", "2026-12-28", TZ)).toBeNull();
  });

  it("does not call a show free because the data says 0", () => {
    const zero = { ...show, startDate: "2026-12-28T20:30:00-0500", offers: { price: 0 } };
    expect(readTicketPage(page(zero), "2026-12-28", TZ)).toEqual({
      startsAt: "2026-12-29T01:30:00.000Z",
      priceMinCents: null,
      priceMaxCents: null,
    });
  });

  it("reads a written date and time, unless the day has two", () => {
    const one = "<p>Jan 5,&nbsp; 2027 &nbsp;at 7:00PM</p><p>Jan 6, 2027 at 2:00PM</p>";
    expect(readTicketPage(one, "2027-01-05", TZ)?.startsAt).toBe("2027-01-06T00:00:00.000Z");
    expect(readTicketPage(`${one} Jan 5, 2027 at 2:00PM`, "2027-01-05", TZ)).toBeNull();
    expect(readTicketPage(one, "2027-01-15", TZ)).toBeNull();
  });

  it("leaves the price empty when there is none", () => {
    expect(readTicketPage(page({ ...show, offers: undefined }), "2026-12-28", TZ)).toMatchObject({
      priceMinCents: null,
      priceMaxCents: null,
    });
  });
});

describe("addTicketDetails", () => {
  const details = {
    startsAt: "2026-12-29T01:30:00.000Z",
    priceMinCents: 1785,
    priceMaxCents: 1785,
  };

  it("fills in what is missing", () => {
    const event = makeSuggestion({
      allDay: true,
      priceKnown: false,
      priceMinCents: null,
      priceMaxCents: null,
    });
    expect(addTicketDetails(event, details)).toMatchObject({
      ...details,
      allDay: false,
      priceKnown: true,
    });
  });

  it("keeps what the calendar already said", () => {
    const event = makeSuggestion({ allDay: false, priceKnown: true, priceMinCents: 500 });
    expect(addTicketDetails(event, details)).toEqual(event);
  });
});

import { describe, expect, it } from "vitest";
import {
  daysTogether,
  nextAnswer,
  photoSource,
  rotatingPhotoOverrides,
} from "./studio";
describe("calendar-day counter", () => {
  it("shows 74 on December 18 2026", () =>
    expect(daysTogether(new Date("2026-12-18T22:00:00Z"))).toBe(74));
  it("increments at New York midnight, not UTC midnight", () => {
    expect(daysTogether(new Date("2026-12-19T04:59:59Z"))).toBe(74);
    expect(daysTogether(new Date("2026-12-19T05:00:00Z"))).toBe(75);
  });
  it("handles daylight saving and leap years by calendar dates", () => {
    expect(daysTogether(new Date("2026-10-06T16:00:00Z"))).toBe(1);
    expect(daysTogether(new Date("2026-10-05T16:00:00Z"))).toBe(0);
    expect(daysTogether(new Date("2027-03-14T16:00:00Z"))).toBe(160);
  });
});
describe("letter answers", () => {
  it("accepts yes immediately", () =>
    expect(nextAnswer("unanswered", "yes")).toBe("accepted"));
  it("gives one playful try-again without accepting", () =>
    expect(nextAnswer("unanswered", "alternate")).toBe("try-again"));
  it("accepts either button after the alternate changes to yes", () =>
    expect(nextAnswer("try-again", "alternate")).toBe("accepted"));
  it("does not undo an accepted answer", () =>
    expect(nextAnswer("accepted", "alternate")).toBe("accepted"));
});
describe("photo overrides", () => {
  it("uses a chosen photo over the default", () =>
    expect(
      photoSource("photo1", { photo1: "data:image/jpeg;base64,example" })
    ).toBe("data:image/jpeg;base64,example"));
  it("restores defaults when the override is absent", () =>
    expect(photoSource("photo1", {})).toBe("/images/mountain-walk.jpg"));
  it("leaves illustrated poster artwork available by default", () =>
    expect(photoSource("spiderman", {})).toBe(""));
  it("cycles all image frames through the shared image list", () => {
    const first = rotatingPhotoOverrides(
      ["one.jpg", "two.jpg", "three.jpg"],
      0
    );
    const next = rotatingPhotoOverrides(["one.jpg", "two.jpg", "three.jpg"], 1);
    expect(first).toMatchObject({
      photo1: "one.jpg",
      photo2: "two.jpg",
      photo3: "three.jpg",
      window: "one.jpg",
      spiderman: "two.jpg",
      dahlia: "three.jpg",
      verse: "one.jpg",
      print: "two.jpg",
    });
    expect(next.photo1).toBe("two.jpg");
    expect(next.photo2).toBe("three.jpg");
  });
  it("returns no rotation overrides for an empty shared image list", () =>
    expect(rotatingPhotoOverrides([], 0)).toEqual({}));
});

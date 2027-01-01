import { describe, it, expect } from "vitest";
import Queue from "tinyqueue";
import sweepEventsComp from "../src/compare_events";
import SweepEvent from "../src/sweep_event";

describe("queue", () => {
  it("should process least(by x) sweep event first", () => {
    const queue = new Queue(undefined, sweepEventsComp);
    const e1 = { point: [0.0, 0.0] } as SweepEvent;
    const e2 = { point: [0.5, 0.5] } as SweepEvent;

    queue.push(e1);
    queue.push(e2);

    expect(queue.pop()).toBe(e1);
    expect(queue.pop()).toBe(e2);
  });

  it("should process least(by y) sweep event first", () => {
    const queue = new Queue(undefined, sweepEventsComp);
    const e1 = { point: [0.0, 0.0] } as SweepEvent;
    const e2 = { point: [0.0, 0.5] } as SweepEvent;

    queue.push(e1);
    queue.push(e2);

    expect(queue.pop()).toBe(e1);
    expect(queue.pop()).toBe(e2);
  });

  it("should pop least(by left prop) sweep event first", () => {
    const queue = new Queue(undefined, sweepEventsComp);
    const e1 = { point: [0.0, 0.0], left: true } as SweepEvent;
    const e2 = { point: [0.0, 0.0], left: false } as SweepEvent;

    queue.push(e1);
    queue.push(e2);

    expect(queue.pop()).toBe(e2);
    expect(queue.pop()).toBe(e1);
  });
});

describe("sweep event comparison x coordinates", () => {
  it("should compare x coordinates correctly", () => {
    const e1 = { point: [0.0, 0.0] } as SweepEvent;
    const e2 = { point: [0.5, 0.5] } as SweepEvent;

    expect(sweepEventsComp(e1, e2)).toBe(-1);
    expect(sweepEventsComp(e2, e1)).toBe(1);
  });
});

describe("sweep event comparison y coordinates", () => {
  it("should compare y coordinates correctly", () => {
    const e1 = { point: [0.0, 0.0] } as SweepEvent;
    const e2 = { point: [0.0, 0.5] } as SweepEvent;

    expect(sweepEventsComp(e1, e2)).toBe(-1);
    expect(sweepEventsComp(e2, e1)).toBe(1);
  });
});

describe("sweep event comparison not left first", () => {
  it("should process not left events first", () => {
    const e1 = { point: [0.0, 0.0], left: true } as SweepEvent;
    const e2 = { point: [0.0, 0.0], left: false } as SweepEvent;

    expect(sweepEventsComp(e1, e2)).toBe(1);
    expect(sweepEventsComp(e2, e1)).toBe(-1);
  });
});

describe("sweep event comparison shared start point not collinear edges", () => {
  it("orders nearly collinear edges consistently at both ends", () => {
    // The exact determinant is 1, but the two products in a plain
    // floating-point cross product round to the same number.
    const n = 2 ** 27;
    for (const left of [true, false]) {
      const sign = left ? 1 : -1;
      const a = new SweepEvent([0, 0], left, new SweepEvent([sign * n, sign * (n - 1)], !left));
      const b = new SweepEvent(
        [0, 0],
        left,
        new SweepEvent([sign * (2 * n + 1), sign * (2 * n - 1)], !left),
      );
      expect(sweepEventsComp(a, b)).toBe(-sign);
      expect(sweepEventsComp(b, a)).toBe(sign);
    }
  });

  it("should process lower edge first", () => {
    const e1 = new SweepEvent([0.0, 0.0], true, new SweepEvent([1, 1], false));
    const e2 = new SweepEvent([0.0, 0.0], true, new SweepEvent([2, 3], false));

    expect(sweepEventsComp(e1, e2)).toBe(-1);
    expect(sweepEventsComp(e2, e1)).toBe(1);
  });
});

describe("sweep event comparison collinear edges", () => {
  it("should process clipping before subject", () => {
    const e1 = new SweepEvent([0.0, 0.0], true, new SweepEvent([1, 1], false), true);
    const e2 = new SweepEvent([0.0, 0.0], true, new SweepEvent([2, 2], false), false);

    expect(sweepEventsComp(e1, e2)).toBe(-1);
    expect(sweepEventsComp(e2, e1)).toBe(1);
  });
});

import signedArea from "./signed_area";
import SweepEvent from "./sweep_event";
import { Position } from "./types";

/**
 * @param  {SweepEvent} e1
 * @param  {SweepEvent} e2
 * @return {number}
 */
export default function compareEvents(e1: SweepEvent, e2: SweepEvent): number {
  const p1 = e1.point;
  const p2 = e2.point;

  // Different x-coordinate
  if (p1[0] > p2[0]) return 1;
  if (p1[0] < p2[0]) return -1;

  // Different points, but same x-coordinate
  // Event with lower y-coordinate is processed first
  if (p1[1] !== p2[1]) return p1[1] > p2[1] ? 1 : -1;

  return specialCases(e1, e2, p1);
}

function specialCases(e1: SweepEvent, e2: SweepEvent, p1: Position): number {
  // Same coordinates, but one is a left endpoint and the other is
  // a right endpoint. The right endpoint is processed first
  if (e1.left !== e2.left) return e1.left ? 1 : -1;

  // The lower edge comes first. At a shared right endpoint the rays
  // point backwards, so their order is reversed.
  const turn = signedArea(p1, e1.otherEvent!.point, e2.otherEvent!.point);
  if (turn !== 0) return e1.left ? -turn : turn;

  return !e1.isSubject && e2.isSubject ? 1 : -1;
}

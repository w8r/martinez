import signedArea from "./signed_area";
import compareEvents from "./compare_events";
import equals from "./equals";
import SweepEvent from "./sweep_event";

/**
 * @param  {SweepEvent} le1
 * @param  {SweepEvent} le2
 * @return {number}
 */
export default function compareSegments(le1: SweepEvent, le2: SweepEvent): number {
  if (le1 === le2) return 0;

  const sharedStart = equals(le1.point, le2.point);
  const start = sharedStart ? 0 : signedArea(le1.point, le1.otherEvent!.point, le2.point);
  const turn = start || signedArea(le1.point, le1.otherEvent!.point, le2.otherEvent!.point);
  if (turn !== 0) {
    // At a shared start the turn already gives the order of the two rays.
    if (sharedStart) return -turn;

    // Different left endpoint: use the left endpoint to sort
    if (le1.point[0] === le2.point[0]) return le1.point[1] < le2.point[1] ? -1 : 1;

    // Compare at the later start. If le2 starts later, its side is already known.
    if (le1.point[0] > le2.point[0]) return le2.isAbove(le1.point) ? -1 : 1;
    return start > 0 ? -1 : 1;
  }

  if (le1.isSubject === le2.isSubject) {
    if (sharedStart) {
      if (equals(le1.otherEvent!.point, le2.otherEvent!.point)) return 0;
      return (le1.contourId ?? 0) > (le2.contourId ?? 0) ? 1 : -1;
    }
  } else {
    // Segments are collinear, but belong to separate polygons
    return le1.isSubject ? -1 : 1;
  }

  return compareEvents(le1, le2) === 1 ? 1 : -1;
}

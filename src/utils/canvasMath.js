export function pointToSegmentDistance(px, py, a, b) {
  const x = a.x;
  const y = a.y;
  const x2 = b.x;
  const y2 = b.y;
  const A = px - x;
  const B = py - y;
  const C = x2 - x;
  const D = y2 - y;
  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;
  if (lenSq !== 0) {
    param = dot / lenSq;
  }
  let xx;
  let yy;
  if (param < 0) {
    xx = x;
    yy = y;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x + param * C;
    yy = y + param * D;
  }
  const dx = px - xx;
  const dy = py - yy;
  return Math.sqrt(dx * dx + dy * dy);
}

export function bboxForPath(points) {
  if (!points || points.length === 0) {
    return { x: 0, y: 0, w: 0, h: 0 };
  }
  let minx = points[0].x;
  let miny = points[0].y;
  let maxx = points[0].x;
  let maxy = points[0].y;
  for (const p of points) {
    if (p.x < minx) minx = p.x;
    if (p.x > maxx) maxx = p.x;
    if (p.y < miny) miny = p.y;
    if (p.y > maxy) maxy = p.y;
  }
  return { x: minx, y: miny, w: maxx - minx, h: maxy - miny };
}

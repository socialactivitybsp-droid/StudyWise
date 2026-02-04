import { pointToSegmentDistance } from './canvasMath.js';

export function hitTest(objects, x, y) {
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const obj = objects[i];
    if (obj.type === 'path') {
      const pts = obj.points || [];
      for (let j = 0; j < pts.length - 1; j += 1) {
        if (pointToSegmentDistance(x, y, pts[j], pts[j + 1]) <= Math.max(8, obj.size + 4)) {
          return obj.id;
        }
      }
    } else if (obj.type === 'rect') {
      if (x >= obj.x && x <= obj.x + obj.w && y >= obj.y && y <= obj.y + obj.h) {
        return obj.id;
      }
    } else if (obj.type === 'circle') {
      const dx = x - obj.cx;
      const dy = y - obj.cy;
      if (Math.sqrt(dx * dx + dy * dy) <= obj.r + 6) {
        return obj.id;
      }
    } else if (obj.type === 'line' || obj.type === 'arrow') {
      if (pointToSegmentDistance(x, y, { x: obj.x1, y: obj.y1 }, { x: obj.x2, y: obj.y2 }) <= Math.max(8, obj.size + 4)) {
        return obj.id;
      }
    }
  }
  return null;
}

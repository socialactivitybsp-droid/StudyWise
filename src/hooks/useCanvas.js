import { useCallback, useEffect, useRef } from 'react';
import { bboxForPath } from '../utils/canvasMath.js';
import { hitTest } from '../utils/hitTest.js';
import useTheme from './useTheme.js';

const SHAPE_MODES = new Set(['rect', 'circle', 'line', 'arrow']);

export default function useCanvas({
  canvasRef,
  open,
  mode,
  strokeColor,
  strokeSize,
  currentPage,
  objectsRef,
  setObjects,
  saveCurrentPage,
  pushHistory,
  undo,
  redo,
}) {
  const { theme } = useTheme();
  const pointerStateRef = useRef({
    isPointerDown: false,
    pointerStart: null,
    currentPath: null,
    selectedId: null,
    dragOffset: null,
  });

  const makeId = useCallback(() => `o_${Math.random().toString(36).slice(2, 9)}` , []);

  const pt = useCallback((x, y) => ({ x: Math.round(x), y: Math.round(y) }), []);

  const getCanvasPos = useCallback((event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }, [canvasRef]);

  const drawObject = useCallback((ctx, obj, preview) => {
    ctx.save();
    ctx.lineWidth = obj.size || 2;
    ctx.strokeStyle = obj.color || '#000';
    ctx.fillStyle = obj.color || '#000';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (obj.type === 'path') {
      ctx.beginPath();
      const pts = obj.points || [];
      if (pts.length === 0) {
        ctx.restore();
        return;
      }
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i += 1) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    } else if (obj.type === 'rect') {
      if (preview) ctx.setLineDash([6, 6]);
      ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
    } else if (obj.type === 'circle') {
      if (preview) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(obj.cx, obj.cy, obj.r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (obj.type === 'line') {
      if (preview) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(obj.x1, obj.y1);
      ctx.lineTo(obj.x2, obj.y2);
      ctx.stroke();
    } else if (obj.type === 'arrow') {
      if (preview) ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(obj.x1, obj.y1);
      ctx.lineTo(obj.x2, obj.y2);
      ctx.stroke();
      const angle = Math.atan2(obj.y2 - obj.y1, obj.x2 - obj.x1);
      const headLen = Math.max(10, (obj.size || 2) * 6);
      const side1 = angle + Math.PI / 7;
      const side2 = angle - Math.PI / 7;
      const hx1 = obj.x2 - Math.cos(side1) * headLen;
      const hy1 = obj.y2 - Math.sin(side1) * headLen;
      const hx2 = obj.x2 - Math.cos(side2) * headLen;
      const hy2 = obj.y2 - Math.sin(side2) * headLen;
      ctx.beginPath();
      ctx.moveTo(obj.x2, obj.y2);
      ctx.lineTo(hx1, hy1);
      ctx.lineTo(hx2, hy2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }, []);

  const drawSelectionOutline = useCallback((ctx, obj) => {
    ctx.save();
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    if (obj.type === 'path') {
      const box = bboxForPath(obj.points);
      ctx.strokeRect(box.x, box.y, box.w, box.h);
    } else if (obj.type === 'rect') {
      ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);
    } else if (obj.type === 'circle') {
      ctx.beginPath();
      ctx.arc(obj.cx, obj.cy, obj.r + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (obj.type === 'line' || obj.type === 'arrow') {
      const minx = Math.min(obj.x1, obj.x2);
      const miny = Math.min(obj.y1, obj.y2);
      const w = Math.abs(obj.x2 - obj.x1);
      const h = Math.abs(obj.y2 - obj.y1);
      ctx.strokeRect(minx - 6, miny - 6, w + 12, h + 12);
    }
    ctx.restore();
  }, []);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = theme === 'dark' ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    objectsRef.current.forEach((obj) => drawObject(ctx, obj, false));
    const { selectedId } = pointerStateRef.current;
    if (selectedId) {
      const selected = objectsRef.current.find((obj) => obj.id === selectedId);
      if (selected) drawSelectionOutline(ctx, selected);
    }
  }, [canvasRef, drawObject, drawSelectionOutline, objectsRef, theme]);

  const redrawWithPreview = useCallback((previewObj) => {
    redraw();
    if (!previewObj) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawObject(ctx, previewObj, true);
  }, [canvasRef, drawObject, redraw]);

  const previewObjectFromMode = useCallback((x1, y1, x2, y2) => {
    if (mode === 'rect') {
      const x = Math.min(x1, x2);
      const y = Math.min(y1, y2);
      const w = Math.abs(x2 - x1);
      const h = Math.abs(y2 - y1);
      return { id: makeId(), type: 'rect', x, y, w, h, color: strokeColor, size: strokeSize };
    }
    if (mode === 'circle') {
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2;
      const rx = Math.abs(x2 - x1) / 2;
      const ry = Math.abs(y2 - y1) / 2;
      const r = Math.max(2, Math.sqrt(rx * rx + ry * ry) / Math.SQRT2);
      return { id: makeId(), type: 'circle', cx, cy, r, color: strokeColor, size: strokeSize };
    }
    if (mode === 'line') {
      return { id: makeId(), type: 'line', x1, y1, x2, y2, color: strokeColor, size: strokeSize };
    }
    if (mode === 'arrow') {
      return { id: makeId(), type: 'arrow', x1, y1, x2, y2, color: strokeColor, size: strokeSize };
    }
    return null;
  }, [makeId, mode, strokeColor, strokeSize]);

  const moveObjectBy = useCallback((id, dx, dy) => {
    const next = objectsRef.current.map((obj) => {
      if (obj.id !== id) return obj;
      if (obj.type === 'path') {
        return { ...obj, points: obj.points.map((p) => ({ x: p.x + dx, y: p.y + dy })) };
      }
      if (obj.type === 'rect') {
        return { ...obj, x: obj.x + dx, y: obj.y + dy };
      }
      if (obj.type === 'circle') {
        return { ...obj, cx: obj.cx + dx, cy: obj.cy + dy };
      }
      if (obj.type === 'line' || obj.type === 'arrow') {
        return { ...obj, x1: obj.x1 + dx, y1: obj.y1 + dy, x2: obj.x2 + dx, y2: obj.y2 + dy };
      }
      return obj;
    });
    setObjects(next);
  }, [objectsRef, setObjects]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onPointerDown = (event) => {
      const { x, y } = getCanvasPos(event);
      const pos = pt(x, y);
      pointerStateRef.current.isPointerDown = true;
      pointerStateRef.current.pointerStart = pos;
      pushHistory(currentPage, objectsRef.current);

      if (mode === 'pen') {
        const path = { id: makeId(), type: 'path', color: strokeColor, size: strokeSize, points: [pos] };
        pointerStateRef.current.currentPath = path;
        setObjects([...objectsRef.current, path]);
        pointerStateRef.current.selectedId = null;
        redraw();
        return;
      }

      if (mode === 'eraser') {
        const hit = hitTest(objectsRef.current, pos.x, pos.y);
        if (hit) {
          setObjects(objectsRef.current.filter((obj) => obj.id !== hit));
          saveCurrentPage();
          redraw();
        }
        pointerStateRef.current.selectedId = null;
        return;
      }

      if (SHAPE_MODES.has(mode)) {
        const hit = hitTest(objectsRef.current, pos.x, pos.y);
        if (hit) {
          pointerStateRef.current.selectedId = hit;
          pointerStateRef.current.dragOffset = pos;
        } else {
          pointerStateRef.current.pointerStart = pos;
          pointerStateRef.current.selectedId = null;
        }
        redraw();
      }
    };

    const onPointerMove = (event) => {
      if (!pointerStateRef.current.isPointerDown) return;
      const { x, y } = getCanvasPos(event);
      const pos = pt(x, y);

      if (mode === 'pen' && pointerStateRef.current.currentPath) {
        const path = pointerStateRef.current.currentPath;
        path.points.push(pos);
        setObjects([...objectsRef.current.slice(0, -1), path]);
        redraw();
        return;
      }

      if (mode === 'eraser') {
        const hit = hitTest(objectsRef.current, pos.x, pos.y);
        if (hit) {
          setObjects(objectsRef.current.filter((obj) => obj.id !== hit));
          saveCurrentPage();
          redraw();
        }
        return;
      }

      if (pointerStateRef.current.selectedId && pointerStateRef.current.dragOffset) {
        const dx = pos.x - pointerStateRef.current.dragOffset.x;
        const dy = pos.y - pointerStateRef.current.dragOffset.y;
        moveObjectBy(pointerStateRef.current.selectedId, dx, dy);
        pointerStateRef.current.dragOffset = pos;
        redraw();
        return;
      }

      if (pointerStateRef.current.pointerStart && SHAPE_MODES.has(mode) && !pointerStateRef.current.selectedId) {
        const start = pointerStateRef.current.pointerStart;
        const previewObj = previewObjectFromMode(start.x, start.y, pos.x, pos.y);
        redrawWithPreview(previewObj);
      }
    };

    const onPointerUp = (event) => {
      const { x, y } = getCanvasPos(event);
      const pos = pt(x, y);
      pointerStateRef.current.isPointerDown = false;

      if (mode === 'pen') {
        const path = pointerStateRef.current.currentPath;
        if (path) {
          if (path.points.length < 2) {
            setObjects(objectsRef.current.filter((obj) => obj.id !== path.id));
          }
          pointerStateRef.current.currentPath = null;
          saveCurrentPage();
          pushHistory(currentPage, objectsRef.current);
        }
        return;
      }

      if (mode === 'eraser') {
        return;
      }

      if (pointerStateRef.current.pointerStart && SHAPE_MODES.has(mode) && !pointerStateRef.current.selectedId) {
        const start = pointerStateRef.current.pointerStart;
        const obj = previewObjectFromMode(start.x, start.y, pos.x, pos.y);
        if (obj) {
          setObjects([...objectsRef.current, obj]);
          saveCurrentPage();
          pushHistory(currentPage, [...objectsRef.current, obj]);
        }
        pointerStateRef.current.pointerStart = null;
        redraw();
        return;
      }

      if (pointerStateRef.current.selectedId) {
        pointerStateRef.current.dragOffset = null;
        pointerStateRef.current.pointerStart = null;
        saveCurrentPage();
        pushHistory(currentPage, objectsRef.current);
        return;
      }

      pointerStateRef.current.selectedId = null;
      redraw();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
    };
  }, [
    canvasRef,
    currentPage,
    getCanvasPos,
    makeId,
    mode,
    objectsRef,
    open,
    pt,
    pushHistory,
    redraw,
    redrawWithPreview,
    saveCurrentPage,
    setObjects,
    strokeColor,
    strokeSize,
    moveObjectBy,
    previewObjectFromMode,
  ]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      canvas.width = Math.floor(canvas.offsetWidth);
      canvas.height = Math.floor(canvas.offsetHeight);
      redraw();
    };

    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });

    observer.observe(canvas);
    resizeCanvas();

    return () => observer.disconnect();
  }, [canvasRef, open, redraw]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo(currentPage, objectsRef.current, (next) => {
          setObjects(next);
          saveCurrentPage();
          redraw();
        });
      }
      if (
        (event.ctrlKey && event.key.toLowerCase() === 'y') ||
        (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'z')
      ) {
        event.preventDefault();
        redo(currentPage, objectsRef.current, (next) => {
          setObjects(next);
          saveCurrentPage();
          redraw();
        });
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [currentPage, open, objectsRef, redo, undo, redraw, saveCurrentPage, setObjects]);

  useEffect(() => {
    if (!open) return;
    redraw();
  }, [open, theme, redraw]);

  return { redraw };
}

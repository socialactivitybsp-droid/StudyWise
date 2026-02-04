import React, { useContext, useEffect } from 'react';
import useCanvas from '../../hooks/useCanvas.js';
import { WhiteboardContext } from '../../context/WhiteboardContext.jsx';
import styles from './Canvas.module.css';

export default function Canvas({ canvasRef, onReady }) {
  const whiteboard = useContext(WhiteboardContext);
  const { redraw } = useCanvas({
    canvasRef,
    open: whiteboard.open,
    mode: whiteboard.mode,
    strokeColor: whiteboard.strokeColor,
    strokeSize: whiteboard.strokeSize,
    currentPage: whiteboard.currentPage,
    objectsRef: whiteboard.objectsRef,
    setObjects: whiteboard.setObjects,
    saveCurrentPage: whiteboard.saveCurrentPage,
    pushHistory: whiteboard.pushHistory,
    undo: whiteboard.undo,
    redo: whiteboard.redo,
  });

  useEffect(() => {
    redraw();
  }, [redraw, whiteboard.currentPage]);

  useEffect(() => {
    if (onReady) onReady(redraw);
  }, [onReady, redraw]);

  return <canvas ref={canvasRef} className={styles.canvas} />;
}

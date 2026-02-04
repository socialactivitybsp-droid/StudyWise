import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WhiteboardContext } from '../../context/WhiteboardContext.jsx';
import useUndoRedo from '../../hooks/useUndoRedo.js';
import useWhiteboard from '../../hooks/useWhiteboard.js';
import Modal from '../Modal/Modal.jsx';
import Canvas from './Canvas.jsx';
import PageControls from './PageControls.jsx';
import ShapeControls from './ShapeControls.jsx';
import Toolbar from './Toolbar.jsx';
import styles from './Whiteboard.module.css';

export default function Whiteboard({ open, onClose }) {
  const canvasRef = useRef(null);
  const redrawRef = useRef(() => {});
  const [deleteFlash, setDeleteFlash] = useState(false);
  const deleteTimerRef = useRef(null);
  const whiteboard = useWhiteboard({ open });
  const history = useUndoRedo();

  const handleUndo = useCallback(() => {
    history.undo(whiteboard.currentPage, whiteboard.objectsRef.current, (next) => {
      whiteboard.setObjects(next);
      whiteboard.saveCurrentPage();
      redrawRef.current();
    });
  }, [history, whiteboard]);

  const handleRedo = useCallback(() => {
    history.redo(whiteboard.currentPage, whiteboard.objectsRef.current, (next) => {
      whiteboard.setObjects(next);
      whiteboard.saveCurrentPage();
      redrawRef.current();
    });
  }, [history, whiteboard]);

  const handleDeletePage = useCallback(() => {
    setDeleteFlash(true);
    if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
    deleteTimerRef.current = setTimeout(() => setDeleteFlash(false), 450);
  }, []);

  const confirmDeletePage = useCallback(() => {
    const removedPage = whiteboard.pagesCount;
    if (!whiteboard.deletePage()) {
      alert('Cannot delete the only page');
      return;
    }
    history.removePageHistory(removedPage);
  }, [history, whiteboard]);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const interval = setInterval(() => {
      whiteboard.saveCurrentPage();
    }, 4000);
    const handleBeforeUnload = () => {
      whiteboard.saveCurrentPage();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [open, whiteboard]);

  useEffect(() => {
    if (!open) return undefined;
    return () => {
      whiteboard.saveCurrentPage();
    };
  }, [open, whiteboard]);

  const contextValue = useMemo(() => ({
    ...whiteboard,
    canvasRef,
    open,
    onClose,
    pushHistory: history.pushHistory,
    undo: handleUndo,
    redo: handleRedo,
    onDeleteFlash: handleDeletePage,
    onDeleteConfirm: confirmDeletePage,
    deleteFlash,
  }), [
    whiteboard,
    canvasRef,
    open,
    onClose,
    history.pushHistory,
    handleUndo,
    handleRedo,
    handleDeletePage,
    confirmDeletePage,
    deleteFlash,
  ]);

  return (
    <WhiteboardContext.Provider value={contextValue}>
      <Modal
        open={open}
        onClose={onClose}
        className={styles.card}
        contentProps={{ role: 'dialog', 'aria-label': 'Whiteboard' }}
      >
        <div className={styles.controls}>
          <Toolbar />
          <ShapeControls />
          <PageControls />
          <div className={styles.deleteWrap}>
            <button
              className={`${styles.deleteButton} ${deleteFlash ? styles.flash : ''}`}
              onClick={handleDeletePage}
              onDoubleClick={confirmDeletePage}
              title="Double-click to delete page"
            >
              🗑 Delete Page
            </button>
          </div>
          <div className={styles.undoRedoGroup}>
            <button className={styles.actionButton} onClick={handleUndo}>
              Undo
            </button>
            <button className={styles.actionButtonSecondary} onClick={handleRedo}>
              Redo
            </button>
          </div>
          <div className={styles.saveWrap}>
            <button
              className={styles.saveButton}
              onClick={() => {
                whiteboard.saveCurrentPage();
                alert(`Saved page ${whiteboard.currentPage}`);
              }}
            >
              Save
            </button>
          </div>
        </div>
        <div className={styles.canvasWrap}>
          <Canvas canvasRef={canvasRef} onReady={(fn) => { redrawRef.current = fn; }} />
        </div>
      </Modal>
    </WhiteboardContext.Provider>
  );
}

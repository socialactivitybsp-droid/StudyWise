import { useCallback, useRef } from 'react';

const HISTORY_LIMIT = 60;

export default function useUndoRedo() {
  const historyRef = useRef({});

  const ensurePage = useCallback((page) => {
    if (!historyRef.current[page]) {
      historyRef.current[page] = { undo: [], redo: [] };
    }
    return historyRef.current[page];
  }, []);

  const pushHistory = useCallback((page, snapshot) => {
    const pageHistory = ensurePage(page);
    pageHistory.undo.push(JSON.stringify(snapshot));
    if (pageHistory.undo.length > HISTORY_LIMIT) {
      pageHistory.undo.shift();
    }
    pageHistory.redo = [];
  }, [ensurePage]);

  const undo = useCallback((page, currentSnapshot, applySnapshot) => {
    const pageHistory = ensurePage(page);
    if (pageHistory.undo.length === 0) return;
    pageHistory.redo.push(JSON.stringify(currentSnapshot));
    const prev = pageHistory.undo.pop();
    try {
      applySnapshot(JSON.parse(prev));
    } catch {
      applySnapshot([]);
    }
  }, [ensurePage]);

  const redo = useCallback((page, currentSnapshot, applySnapshot) => {
    const pageHistory = ensurePage(page);
    if (pageHistory.redo.length === 0) return;
    pageHistory.undo.push(JSON.stringify(currentSnapshot));
    const next = pageHistory.redo.pop();
    try {
      applySnapshot(JSON.parse(next));
    } catch {
      applySnapshot([]);
    }
  }, [ensurePage]);

  const clearHistory = useCallback((page) => {
    if (historyRef.current[page]) {
      historyRef.current[page] = { undo: [], redo: [] };
    }
  }, []);

  const removePageHistory = useCallback((page) => {
    delete historyRef.current[page];
  }, []);

  return {
    pushHistory,
    undo,
    redo,
    clearHistory,
    removePageHistory,
  };
}

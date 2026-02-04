import { useCallback, useEffect, useRef, useState } from 'react';
import { getPagesCount, loadPageObjects, savePageObjects, shiftPagesAfterDelete } from '../utils/storage.js';

export const MODES = {
  pen: 'pen',
  eraser: 'eraser',
  rect: 'rect',
  circle: 'circle',
  line: 'line',
  arrow: 'arrow',
};

export default function useWhiteboard({ open }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pagesCount, setPagesCount] = useState(1);
  const [mode, setMode] = useState(MODES.pen);
  const [strokeColor, setStrokeColor] = useState('#111111');
  const [strokeSize, setStrokeSize] = useState(3);
  const objectsRef = useRef([]);

  const loadPage = useCallback((page) => {
    objectsRef.current = loadPageObjects(page);
    setCurrentPage(page);
  }, []);

  const saveCurrentPage = useCallback(() => {
    savePageObjects(currentPage, objectsRef.current);
  }, [currentPage]);

  const initFromStorage = useCallback(() => {
    const count = getPagesCount();
    setPagesCount(count);
    const validPage = Math.min(currentPage, count);
    loadPage(validPage);
  }, [currentPage, loadPage]);

  const nextPage = useCallback(() => {
    savePageObjects(currentPage, objectsRef.current);
    if (currentPage >= pagesCount) {
      const newPage = pagesCount + 1;
      setPagesCount(newPage);
      objectsRef.current = [];
      setCurrentPage(newPage);
      savePageObjects(newPage, []);
      return;
    }
    loadPage(currentPage + 1);
  }, [currentPage, pagesCount, loadPage]);

  const prevPage = useCallback(() => {
    if (currentPage <= 1) {
      return false;
    }
    savePageObjects(currentPage, objectsRef.current);
    loadPage(currentPage - 1);
    return true;
  }, [currentPage, loadPage]);

  const selectPage = useCallback((page) => {
    if (!page || page < 1 || page > pagesCount) return;
    savePageObjects(currentPage, objectsRef.current);
    loadPage(page);
  }, [currentPage, pagesCount, loadPage]);

  const deletePage = useCallback(() => {
    if (pagesCount === 1) return false;
    shiftPagesAfterDelete(currentPage, pagesCount);
    const newCount = pagesCount - 1;
    const nextPage = currentPage > newCount ? newCount : currentPage;
    setPagesCount(newCount);
    loadPage(nextPage);
    return true;
  }, [currentPage, pagesCount, loadPage]);

  const setObjects = useCallback((nextObjects) => {
    objectsRef.current = nextObjects;
  }, []);

  useEffect(() => {
    if (!open) return;
    initFromStorage();
    setMode(MODES.pen);
  }, [open, initFromStorage]);

  return {
    currentPage,
    pagesCount,
    mode,
    strokeColor,
    strokeSize,
    objectsRef,
    setMode,
    setStrokeColor,
    setStrokeSize,
    setObjects,
    saveCurrentPage,
    initFromStorage,
    nextPage,
    prevPage,
    selectPage,
    deletePage,
    loadPage,
  };
}

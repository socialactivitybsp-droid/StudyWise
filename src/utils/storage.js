const STORAGE_PREFIX = 'studywise_whiteboard_page_';
const STORAGE_VECTOR_SUFFIX = '_vector';

export function vectorKeyFor(page) {
  return `${STORAGE_PREFIX}${page}${STORAGE_VECTOR_SUFFIX}`;
}

export function loadPageObjects(page) {
  const raw = localStorage.getItem(vectorKeyFor(page));
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function savePageObjects(page, objects) {
  try {
    localStorage.setItem(vectorKeyFor(page), JSON.stringify(objects));
  } catch (error) {
    console.warn('Failed saving whiteboard page', error);
  }
}

export function getPagesCount() {
  let count = 1;
  while (true) {
    const key = vectorKeyFor(count);
    if (localStorage.getItem(key)) {
      count += 1;
      continue;
    }
    break;
  }
  return Math.max(1, count - 1 || 1);
}

export function shiftPagesAfterDelete(startPage, pagesCount) {
  for (let i = startPage; i < pagesCount; i += 1) {
    const next = localStorage.getItem(vectorKeyFor(i + 1));
    if (next) {
      localStorage.setItem(vectorKeyFor(i), next);
    } else {
      localStorage.removeItem(vectorKeyFor(i));
    }
  }
  localStorage.removeItem(vectorKeyFor(pagesCount));
}

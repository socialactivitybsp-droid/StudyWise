import React, { useContext } from 'react';
import { WhiteboardContext } from '../../context/WhiteboardContext.jsx';
import styles from './PageControls.module.css';

export default function PageControls() {
  const { currentPage, pagesCount, prevPage, nextPage, selectPage } = useContext(WhiteboardContext);

  return (
    <div className={styles.controls}>
      <button
        className={styles.navButton}
        onClick={() => {
          if (!prevPage()) {
            alert('You are already on Page 1');
          }
        }}
      >
        ←
      </button>
      <select
        className={styles.select}
        value={currentPage}
        onChange={(event) => selectPage(Number(event.target.value))}
      >
        {Array.from({ length: pagesCount }, (_, idx) => idx + 1).map((page) => (
          <option key={page} value={page}>
            Page {page}
          </option>
        ))}
      </select>
      <button className={styles.navButton} onClick={() => nextPage()}>→</button>
    </div>
  );
}

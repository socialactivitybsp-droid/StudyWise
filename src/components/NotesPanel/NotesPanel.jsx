import React, { useEffect, useRef } from 'react';
import styles from './NotesPanel.module.css';

export default function NotesPanel({
  open,
  onClose,
  notesText,
  onChangeNotes,
  onInsertTimestamp,
  onExport,
  textareaRef,
}) {
  const fallbackRef = useRef(null);
  const resolvedRef = textareaRef || fallbackRef;

  useEffect(() => {
    if (open) {
      setTimeout(() => resolvedRef.current?.focus(), 250);
    }
  }, [open, resolvedRef]);

  return (
    <aside className={`${styles.panel} ${open ? styles.open : ''}`} aria-hidden={!open}>
      <div className={styles.head}>
        <h3>Notes</h3>
        <div className={styles.subhead}>⊙ timestamp ready</div>
      </div>
      <textarea
        ref={resolvedRef}
        className={styles.textarea}
        placeholder="Insert timestamps, write notes..."
        value={notesText}
        onChange={(event) => onChangeNotes(event.target.value)}
      />
      <div className={styles.actions}>
        <button className={styles.timestampButton} onClick={onInsertTimestamp}>
          Insert Timestamp (HH:MM:SS - )
        </button>
        <button className={styles.exportButton} onClick={onExport}>
          Export TXT
        </button>
        <button className={styles.closeButton} onClick={onClose}>
          Close
        </button>
      </div>
    </aside>
  );
}

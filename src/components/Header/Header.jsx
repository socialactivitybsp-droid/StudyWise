import React from 'react';
import useTheme from '../../hooks/useTheme.js';
import ThemeToggle from './ThemeToggle.jsx';
import styles from './Header.module.css';

export default function Header({ onToggleNotes, onToggleWhiteboard }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <div className={styles.logo}>SW</div>
        <div>
          <div className={styles.title}>Studywise</div>
          <div className={styles.subtitle}>Dual viewer — Video + PDF</div>
        </div>
      </div>
      <div className={styles.controls}>
        <button className={`${styles.button} ${styles.primary}`} onClick={onToggleNotes}>
          Notes
        </button>
        <button className={styles.button} onClick={onToggleWhiteboard}>
          Whiteboard
        </button>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>
    </header>
  );
}

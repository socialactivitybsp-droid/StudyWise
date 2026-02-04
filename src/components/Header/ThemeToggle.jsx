import React from 'react';
import styles from './ThemeToggle.module.css';

export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button className={styles.button} onClick={onToggle} title="Toggle dark mode">
      {theme === 'dark' ? '🌞' : '🌙'}
    </button>
  );
}

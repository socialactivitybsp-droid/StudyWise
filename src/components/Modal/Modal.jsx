import React from 'react';
import styles from './Modal.module.css';

export default function Modal({ open, onClose, children, className, contentProps = {} }) {
  if (!open) return null;

  return (
    <div
      className={`${styles.overlay} ${open ? styles.show : ''}`}
      aria-hidden={!open}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`${styles.content} ${className || ''}`} {...contentProps}>
        {children}
      </div>
    </div>
  );
}

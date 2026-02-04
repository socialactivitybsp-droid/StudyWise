import React from 'react';
import styles from './ToolButton.module.css';

export default function ToolButton({ active, variant = 'default', className, ...props }) {
  return (
    <button
      className={`${styles.button} ${styles[variant]} ${active ? styles.active : ''} ${className || ''}`}
      {...props}
    />
  );
}

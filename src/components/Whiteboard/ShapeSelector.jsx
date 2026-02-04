import React from 'react';
import ToolButton from './ToolButton.jsx';
import styles from './ShapeSelector.module.css';

export default function ShapeSelector({ shapes, activeShape, onSelect }) {
  return (
    <div className={styles.row}>
      {shapes.map((shape) => (
        <ToolButton
          key={shape.value}
          variant="secondary"
          active={activeShape === shape.value}
          onClick={() => onSelect(shape.value)}
        >
          {shape.label}
        </ToolButton>
      ))}
    </div>
  );
}

import React, { useContext } from 'react';
import { WhiteboardContext } from '../../context/WhiteboardContext.jsx';
import { MODES } from '../../hooks/useWhiteboard.js';
import ShapeSelector from './ShapeSelector.jsx';
import styles from './ShapeControls.module.css';

export default function ShapeControls() {
  const { mode, setMode } = useContext(WhiteboardContext);

  const shapes = [
    { value: MODES.rect, label: 'Rect' },
    { value: MODES.circle, label: 'Circle' },
    { value: MODES.line, label: 'Line' },
    { value: MODES.arrow, label: 'Arrow' },
  ];

  return (
    <div className={styles.section}>
      <div className={styles.label}>Shapes</div>
      <ShapeSelector shapes={shapes} activeShape={mode} onSelect={setMode} />
    </div>
  );
}

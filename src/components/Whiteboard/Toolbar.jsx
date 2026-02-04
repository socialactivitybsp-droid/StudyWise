import React, { useContext } from 'react';
import { WhiteboardContext } from '../../context/WhiteboardContext.jsx';
import { MODES } from '../../hooks/useWhiteboard.js';
import ToolButton from './ToolButton.jsx';
import styles from './Toolbar.module.css';

export default function Toolbar() {
  const { mode, setMode, strokeColor, setStrokeColor, strokeSize, setStrokeSize } = useContext(WhiteboardContext);

  return (
    <div className={styles.section}>
      <div className={styles.label}>Tool</div>
      <ToolButton
        className={styles.penButton}
        active={mode === MODES.pen}
        onClick={() => setMode(MODES.pen)}
      >
        Pen
      </ToolButton>
      <ToolButton
        className={styles.eraserButton}
        active={mode === MODES.eraser}
        onClick={() => setMode(MODES.eraser)}
      >
        Eraser
      </ToolButton>
      <div className={styles.section}>
        <div className={styles.label}>Color</div>
        <input
          className={styles.colorInput}
          type="color"
          value={strokeColor}
          onChange={(event) => setStrokeColor(event.target.value)}
        />
      </div>
      <div className={styles.section}>
        <div className={styles.label}>Size</div>
        <input
          className={styles.range}
          type="range"
          min="1"
          max="40"
          value={strokeSize}
          onChange={(event) => setStrokeSize(Number(event.target.value))}
        />
      </div>
    </div>
  );
}

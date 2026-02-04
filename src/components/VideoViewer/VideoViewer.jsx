import React from 'react';
import styles from './VideoViewer.module.css';

export default function VideoViewer({ videoUrl, onSelectFile, videoRef }) {
  return (
    <div className={styles.pane}>
      <div className={styles.fileRow}>
        <label className={styles.fileInput} htmlFor="videoPicker">
          Choose video
        </label>
        <input
          id="videoPicker"
          type="file"
          accept="video/*"
          className={styles.hiddenInput}
          onChange={(event) => onSelectFile(event.target.files?.[0])}
        />
        <span className={styles.helperText}>Local file supported</span>
      </div>
      <video ref={videoRef} className={styles.viewer} controls preload="metadata" src={videoUrl} />
    </div>
  );
}

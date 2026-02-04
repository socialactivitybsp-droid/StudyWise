import React from 'react';
import styles from './PdfViewer.module.css';

export default function PdfViewer({ pdfUrl, onSelectFile }) {
  return (
    <div className={styles.pane}>
      <div className={styles.fileRow}>
        <label className={styles.fileInput} htmlFor="pdfPicker">
          Choose PDF
        </label>
        <input
          id="pdfPicker"
          type="file"
          accept="application/pdf"
          className={styles.hiddenInput}
          onChange={(event) => onSelectFile(event.target.files?.[0])}
        />
        <span className={styles.helperText}>PDF will render in-browser</span>
      </div>
      <iframe className={styles.viewer} title="PDF viewer" src={pdfUrl} />
    </div>
  );
}

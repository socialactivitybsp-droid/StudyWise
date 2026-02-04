import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Header from '../components/Header/Header.jsx';
import ApiPulse from '../components/ApiPulse/ApiPulse.jsx';
import NotesPanel from '../components/NotesPanel/NotesPanel.jsx';
import PdfViewer from '../components/PdfViewer/PdfViewer.jsx';
import VideoViewer from '../components/VideoViewer/VideoViewer.jsx';
import Whiteboard from '../components/Whiteboard/Whiteboard.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import styles from './App.module.css';

export default function App() {
  const [notesOpen, setNotesOpen] = useState(false);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const [notesText, setNotesText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const videoRef = useRef(null);
  const notesRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle('whiteboard-open', whiteboardOpen);
  }, [whiteboardOpen]);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [videoUrl, pdfUrl]);

  const handleVideoSelect = useCallback((file) => {
    if (!file) return;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(file));
  }, [videoUrl]);

  const handlePdfSelect = useCallback((file) => {
    if (!file) return;
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(URL.createObjectURL(file));
  }, [pdfUrl]);

  const handleInsertTimestamp = useCallback(() => {
    const video = videoRef.current;
    if (!video || Number.isNaN(video.duration) || video.readyState === 0) {
      if (!window.confirm('Video not loaded yet — still insert 00:00:00?')) return;
    }
    const sec = Math.floor(video?.currentTime || 0);
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    const stamp = `${h}:${m}:${s} - `;
    const textarea = notesRef.current;
    if (!textarea) {
      setNotesText((prev) => {
        const needsNewline = prev.length > 0 && !prev.endsWith('\n');
        return `${prev}${needsNewline ? '\n' : ''}${stamp}`;
      });
      return;
    }
    const start = textarea.selectionStart ?? 0;
    const end = textarea.selectionEnd ?? 0;
    const before = notesText.slice(0, start);
    const after = notesText.slice(end);
    const needsNewline = start > 0 && before[before.length - 1] !== '\n';
    const insertion = `${needsNewline ? '\n' : ''}${stamp}`;
    const nextValue = `${before}${insertion}${after}`;
    setNotesText(nextValue);
    requestAnimationFrame(() => {
      const cursor = (before + insertion).length;
      textarea.selectionStart = cursor;
      textarea.selectionEnd = cursor;
      textarea.focus();
    });
  }, [notesText]);

  const handleExportNotes = useCallback(() => {
    const blob = new Blob([notesText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'studywise-notes.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [notesText]);

  const viewerContent = useMemo(() => (
    <div className={styles.viewer}>
      <VideoViewer
        videoUrl={videoUrl}
        onSelectFile={handleVideoSelect}
        videoRef={videoRef}
      />
      <PdfViewer
        pdfUrl={pdfUrl}
        onSelectFile={handlePdfSelect}
      />
    </div>
  ), [handlePdfSelect, handleVideoSelect, pdfUrl, videoUrl]);

  return (
    <ThemeProvider>
      <div className={styles.app}>
        <Header
          onToggleNotes={() => setNotesOpen((prev) => !prev)}
          onToggleWhiteboard={() => setWhiteboardOpen((prev) => !prev)}
        />
        <main className={styles.wrap}>
          <ApiPulse />
          <section className={`${styles.card} main-card`}>
            {viewerContent}
          </section>
        </main>
        <NotesPanel
          open={notesOpen}
          onClose={() => setNotesOpen(false)}
          notesText={notesText}
          onChangeNotes={setNotesText}
          onInsertTimestamp={handleInsertTimestamp}
          onExport={handleExportNotes}
          textareaRef={notesRef}
        />
        <Whiteboard
          open={whiteboardOpen}
          onClose={() => setWhiteboardOpen(false)}
        />
      </div>
    </ThemeProvider>
  );
}

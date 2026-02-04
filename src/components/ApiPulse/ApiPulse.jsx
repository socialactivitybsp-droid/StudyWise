import React from 'react';
import useApiPulse from '../../hooks/useApiPulse.js';
import styles from './ApiPulse.module.css';

export default function ApiPulse() {
  const {
    urlInput,
    setUrlInput,
    checkUrl,
    exportReport,
    result,
    loading,
    error,
    statusTone,
  } = useApiPulse();

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div>
          <h2>API Pulse</h2>
          <p className={styles.subtitle}>Track endpoint health with smart latency baselines.</p>
        </div>
        <button className={styles.exportButton} onClick={exportReport} disabled={!result}>
          Export Health Report
        </button>
      </div>
      <div className={styles.controls}>
        <input
          className={styles.input}
          type="text"
          placeholder="https://api.example.com/health"
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
        />
        <button className={styles.checkButton} onClick={checkUrl} disabled={loading}>
          {loading ? 'Checking…' : 'Check Health'}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {result && (
        <div className={styles.result}>
          <div className={styles.resultHeader}>
            <span className={`${styles.badge} ${styles[statusTone]}`}>
              {result.status === 'orange' ? '⚠️ Orange' : '🟢 Green'}
            </span>
            <span className={styles.url}>{result.url}</span>
          </div>
          <div className={styles.metrics}>
            <div>
              <div className={styles.label}>Latency</div>
              <div className={styles.value}>{result.latency} ms</div>
            </div>
            <div>
              <div className={styles.label}>Baseline Avg</div>
              <div className={styles.value}>{result.average} ms</div>
            </div>
            <div>
              <div className={styles.label}>Risk</div>
              <div className={styles.value}>{result.risk}</div>
            </div>
            <div>
              <div className={styles.label}>Suggested Fix</div>
              <div className={styles.value}>{result.suggestedFix}</div>
            </div>
          </div>
          {result.responseStatus !== null && (
            <div className={styles.responseStatus}>HTTP {result.responseStatus}</div>
          )}
          {result.error && <div className={styles.error}>{result.error}</div>}
          {result.hostingHint && <div className={styles.hint}>{result.hostingHint}</div>}
          {result.endpointHint && <div className={styles.hint}>{result.endpointHint}</div>}
          <div className={styles.history}>
            <span className={styles.label}>Recent:</span>
            <span>{result.history.join(' ms, ')} ms</span>
          </div>
        </div>
      )}
    </section>
  );
}

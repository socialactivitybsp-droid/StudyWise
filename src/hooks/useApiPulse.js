import { useCallback, useMemo, useState } from 'react';
import {
  getEndpointHint,
  getHostingHint,
  getLatencyStatus,
  getRiskAndFix,
  historyKeyFor,
  loadLatencyHistory,
  normalizeUrl,
  saveLatencyHistory,
} from '../utils/health.js';

export default function useApiPulse() {
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const checkUrl = useCallback(async () => {
    setError('');
    const normalized = normalizeUrl(urlInput);
    if (!normalized) {
      setError('Enter a valid URL to test.');
      return;
    }
    let parsedUrl;
    try {
      parsedUrl = new URL(normalized);
    } catch {
      setError('Enter a valid URL to test.');
      return;
    }

    const historyKey = historyKeyFor(parsedUrl.host + parsedUrl.pathname);
    const history = loadLatencyHistory(historyKey);

    setLoading(true);
    const start = performance.now();
    try {
      const response = await fetch(parsedUrl.toString(), {
        method: 'GET',
        cache: 'no-store',
      });
      const latency = Math.round(performance.now() - start);
      const { status, avg } = getLatencyStatus(latency, history);
      const { risk, suggestedFix } = getRiskAndFix(status);
      const nextHistory = saveLatencyHistory(historyKey, [...history, latency]);
      setResult({
        url: parsedUrl.toString(),
        status,
        latency,
        average: Math.round(avg),
        risk,
        suggestedFix,
        responseStatus: response.status,
        history: nextHistory,
        hostingHint: getHostingHint(parsedUrl.hostname),
        endpointHint: getEndpointHint(parsedUrl.pathname),
      });
    } catch (fetchError) {
      const latency = Math.round(performance.now() - start);
      const { status, avg } = getLatencyStatus(latency, history);
      const { risk, suggestedFix } = getRiskAndFix('orange');
      setResult({
        url: parsedUrl.toString(),
        status: 'orange',
        latency,
        average: Math.round(avg || latency),
        risk,
        suggestedFix,
        responseStatus: null,
        history,
        hostingHint: getHostingHint(parsedUrl.hostname),
        endpointHint: getEndpointHint(parsedUrl.pathname),
        error: fetchError?.message || 'Request failed',
      });
    } finally {
      setLoading(false);
    }
  }, [urlInput]);

  const exportReport = useCallback(() => {
    if (!result) return;
    const report = {
      url: result.url,
      status: result.status,
      latency: result.latency,
      risk: result.risk,
      suggested_fix: result.suggestedFix,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'health-report.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [result]);

  const statusTone = useMemo(() => {
    if (!result) return 'neutral';
    return result.status === 'orange' ? 'warning' : 'success';
  }, [result]);

  return {
    urlInput,
    setUrlInput,
    checkUrl,
    exportReport,
    result,
    loading,
    error,
    statusTone,
  };
}

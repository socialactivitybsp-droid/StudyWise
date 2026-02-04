const HISTORY_LIMIT = 5;

export function normalizeUrl(rawUrl) {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function getHostingHint(hostname) {
  const lower = hostname.toLowerCase();
  if (lower.includes('onrender.com') || lower.includes('railway.app') || lower.includes('fly.dev')) {
    return 'Free-tier hosting detected. Cold starts expected.';
  }
  return '';
}

export function getEndpointHint(pathname) {
  if (!pathname || pathname === '/') {
    return 'Try testing a specific business endpoint for accurate health.';
  }
  return '';
}

export function loadLatencyHistory(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return [];
  } catch {
    return [];
  }
}

export function saveLatencyHistory(key, history) {
  const trimmed = history.slice(-HISTORY_LIMIT);
  localStorage.setItem(key, JSON.stringify(trimmed));
  return trimmed;
}

export function historyKeyFor(url) {
  return `api_pulse_history_${url}`;
}

export function getLatencyStatus(current, history) {
  if (history.length === 0) {
    return { status: 'green', avg: current };
  }
  const avg = history.reduce((sum, value) => sum + value, 0) / history.length;
  if (current > avg * 2) {
    return { status: 'orange', avg };
  }
  return { status: 'green', avg };
}

export function getRiskAndFix(status) {
  if (status === 'orange') {
    return { risk: 'moderate', suggestedFix: 'cache / warmup' };
  }
  return { risk: 'low', suggestedFix: 'none' };
}

'use client';

import { useEffect } from 'react';

const RELOAD_KEY = 'vtt_chunk_reload_ts';

function looksLikeChunkError(val: unknown): boolean {
  if (!val) return false;
  const text =
    typeof val === 'string'
      ? val
      : val instanceof Error
        ? `${val.name} ${val.message}`
        : String(val);
  return (
    text.includes('ChunkLoadError') ||
    text.includes('Loading chunk') ||
    text.includes('Failed to fetch dynamically imported module')
  );
}

function triggerGuardedReload() {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || '0');
    if (Date.now() - last > 15000) {
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
}

export default function ChunkRecovery() {
  useEffect(() => {
    const onError = (ev: ErrorEvent) => {
      if (looksLikeChunkError(ev.error) || looksLikeChunkError(ev.message)) {
        ev.preventDefault();
        triggerGuardedReload();
      }
    };

    const onRejection = (ev: PromiseRejectionEvent) => {
      if (looksLikeChunkError(ev.reason)) {
        ev.preventDefault();
        triggerGuardedReload();
      }
    };

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return null;
}

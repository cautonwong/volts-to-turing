'use client';

import { useEffect } from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

const RELOAD_KEY = 'vtt_chunk_reload_ts';

function isChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const msg =
    typeof err === 'string'
      ? err
      : err instanceof Error
        ? `${err.name} ${err.message}`
        : String(err);
  return (
    msg.includes('ChunkLoadError') ||
    msg.includes('Loading chunk') ||
    msg.includes('Failed to fetch dynamically imported module')
  );
}

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!isChunkLoadError(error)) return;
    try {
      const last = Number(sessionStorage.getItem(RELOAD_KEY) || '0');
      if (Date.now() - last > 15000) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
      }
    } catch {
      window.location.reload();
    }
  }, [error]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#11161b] text-[#f3efe6] p-6">
      <div className="max-w-md w-full rounded-xl bg-[#162029] border border-[#2a3947] p-6 space-y-4 text-center shadow-2xl">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#3b1d1d] border border-[#ef4444]/50 text-[#fca5a5]">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-[#faf6ee]">
          页面资源加载中断 · Resource Reload Needed
        </h1>
        <p className="text-xs text-[#94a3b8] leading-relaxed">
          检测到前端模块加载超时或版本更新（ChunkLoadError）。点击下方按钮即可重新加载最新资源，你的通关存档会安全保留。
        </p>
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-md cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重新加载页面</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 text-xs font-medium bg-[#1f2d3a] hover:bg-[#273847] text-[#cbd5e1] border border-[#324658] rounded-md cursor-pointer"
          >
            重试渲染
          </button>
        </div>
      </div>
    </div>
  );
}

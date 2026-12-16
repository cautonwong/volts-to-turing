import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen w-screen flex flex-col items-center justify-center bg-[#11161b] text-[#f3efe6] px-6 text-center">
      <p className="font-mono text-xs tracking-[0.22em] text-[#d4a459] uppercase mb-3">
        404 · OPEN CIRCUIT
      </p>
      <h1 className="text-2xl font-semibold tracking-tight mb-2">
        页面未找到 / Page Not Found
      </h1>
      <p className="text-sm text-[#9aa5b1] max-w-md mb-6">
        当前路径未连接到任何实验台模块，请返回主实验台继续。
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 text-sm font-semibold text-[#11161b] bg-[#e0a84b] hover:bg-[#ebb75d] rounded-lg transition-colors"
      >
        返回主界面 · Return Home
      </Link>
    </main>
  );
}

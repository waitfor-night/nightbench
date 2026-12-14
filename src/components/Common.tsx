import { useEffect } from "react";
import { GitBranch, X } from "lucide-react";
import type { BenchmarkStatus } from "../data/types";

export function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick} aria-label="返回 Nightbench 首页">
      <span className="brand-mark" aria-hidden="true">N</span>
      <span className="brand-word">NIGHTBENCH<span className="brand-dot">®</span></span>
    </button>
  );
}

export function StatusBadge({ status }: { status: BenchmarkStatus }) {
  const labels = {
    active: "持续评测",
    calibrating: "评分校准中",
    draft: "题面草稿",
  };

  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {labels[status]}
    </span>
  );
}

interface HeaderProps {
  onHome: () => void;
  onBenchmarks: () => void;
  onMethodology: () => void;
  current: "overview" | "benchmark";
}

export function Header({ onHome, onBenchmarks, onMethodology, current }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand onClick={onHome} />
        <nav className="main-nav" aria-label="主导航">
          <button className={current === "overview" ? "nav-link active" : "nav-link"} onClick={onHome}>总览</button>
          <button className="nav-link" onClick={onBenchmarks}>Benchmarks</button>
          <button className="nav-link" onClick={onMethodology}>评测方法</button>
        </nav>
        <a className="github-link" href="https://github.com/waitfor-night/nightbench" target="_blank" rel="noreferrer" aria-label="在 GitHub 查看 Nightbench">
          <GitBranch size={17} />
          <span>GitHub</span>
        </a>
      </div>
    </header>
  );
}

export function Footer({ onHome }: { onHome: () => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Brand onClick={onHome} />
        <p>真实任务。独立标准。持续进化。</p>
      </div>
      <div className="footer-bottom">
        <span>© 2026 NIGHTBENCH</span>
        <span className="footer-system"><i /> SYSTEM OPERATIONAL</span>
        <span>BUILT FOR BETTER SIGNALS</span>
      </div>
    </footer>
  );
}

export function MethodologyModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="method-modal" role="dialog" aria-modal="true" aria-labelledby="method-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label="关闭评测方法"><X size={20} /></button>
        <span className="eyebrow">OUR APPROACH / V1.0</span>
        <h2 id="method-title">让每一分都有依据。</h2>
        <p className="method-intro">Nightbench 收集来自真实生活的模型任务。每个 Bench 独立定义评分标准，保留原始题面与逐次结果。</p>
        <div className="method-grid">
          <article><span>01</span><h3>真实任务</h3><p>题面保持原始表达，不为模型额外补全背景或优化提示词。</p></article>
          <article><span>02</span><h3>显式标准</h3><p>评分维度、权重和评测记录随结果展示，校准中的任务不提前排名。</p></article>
          <article><span>03</span><h3>同题比较</h3><p>不同模型使用相同题面与评分流程，结果按 Bench 和评测日期归档。</p></article>
          <article><span>04</span><h3>持续扩展</h3><p>新任务、模型和标准以结构化数据接入，历史版本保持可追溯。</p></article>
        </div>
        <button className="primary-button modal-action" onClick={onClose}>了解，返回探索</button>
      </section>
    </div>
  );
}

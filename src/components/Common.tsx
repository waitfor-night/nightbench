import { useEffect } from "react";
import { GitBranch, Languages, Moon, Sun, X } from "lucide-react";
import type { BenchmarkStatus } from "../data/types";
import { useSettings } from "../context/SettingsContext";

export function Brand({ onClick }: { onClick: () => void }) {
  const { t } = useSettings();
  return (
    <button className="brand" onClick={onClick} aria-label={t("nav.home")}>
      <span className="brand-mark" aria-hidden="true">N</span>
      <span className="brand-word">NIGHTBENCH<span className="brand-dot">®</span></span>
    </button>
  );
}

export function StatusBadge({ status }: { status: BenchmarkStatus }) {
  const { t } = useSettings();
  return (
    <span className={`status-badge status-${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {t(`status.${status}`)}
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
  const { locale, theme, toggleLocale, toggleTheme, t } = useSettings();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand onClick={onHome} />
        <nav className="main-nav" aria-label={locale === "zh" ? "主导航" : "Main navigation"}>
          <button className={current === "overview" ? "nav-link active" : "nav-link"} onClick={onHome}>{t("nav.overview")}</button>
          <button className="nav-link" onClick={onBenchmarks}>{t("nav.benchmarks")}</button>
          <button className="nav-link methodology-nav" onClick={onMethodology}>{t("nav.methodology")}</button>
        </nav>
        <div className="header-actions">
          <button className="preference-button locale-toggle" onClick={toggleLocale} aria-label={t("nav.language")} title={t("nav.language")}><Languages size={15} /><span>{locale === "zh" ? "EN" : "中"}</span></button>
          <button className="preference-button theme-toggle" onClick={toggleTheme} aria-label={t(theme === "dark" ? "nav.light" : "nav.dark")} title={t(theme === "dark" ? "nav.light" : "nav.dark")}>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}</button>
          <a className="github-link" href="https://github.com/waitfor-night/nightbench" target="_blank" rel="noreferrer" aria-label={t("nav.github")}><GitBranch size={17} /><span>GitHub</span></a>
        </div>
      </div>
    </header>
  );
}

export function Footer({ onHome }: { onHome: () => void }) {
  const { t } = useSettings();
  return (
    <footer className="site-footer">
      <div className="footer-top"><Brand onClick={onHome} /><p>{t("footer.tagline")}</p></div>
      <div className="footer-bottom"><span>© 2026 NIGHTBENCH</span><span className="footer-system"><i /> {t("footer.system")}</span><span>{t("footer.built")}</span></div>
    </footer>
  );
}

export function MethodologyModal({ onClose }: { onClose: () => void }) {
  const { t } = useSettings();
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
        <button className="icon-button modal-close" onClick={onClose} aria-label={t("method.close")}><X size={20} /></button>
        <span className="eyebrow">{t("method.eyebrow")}</span>
        <h2 id="method-title">{t("method.title")}</h2>
        <p className="method-intro">{t("method.intro")}</p>
        <div className="method-grid">
          <article><span>01</span><h3>{t("method.oneTitle")}</h3><p>{t("method.oneDescription")}</p></article>
          <article><span>02</span><h3>{t("method.twoTitle")}</h3><p>{t("method.twoDescription")}</p></article>
          <article><span>03</span><h3>{t("method.threeTitle")}</h3><p>{t("method.threeDescription")}</p></article>
          <article><span>04</span><h3>{t("method.fourTitle")}</h3><p>{t("method.fourDescription")}</p></article>
        </div>
        <button className="primary-button modal-action" onClick={onClose}>{t("method.action")}</button>
      </section>
    </div>
  );
}

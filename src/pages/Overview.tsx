import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import { benchmarks, localizeBenchmark, totalRuns, uniqueModels } from "../data";
import type { BenchmarkStatus } from "../data/types";
import { StatusBadge } from "../components/Common";
import { useSettings } from "../context/SettingsContext";

interface OverviewProps {
  onOpenBenchmark: (slug: string) => void;
  onMethodology: () => void;
}

export default function Overview({ onOpenBenchmark, onMethodology }: OverviewProps) {
  const { locale, t } = useSettings();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | BenchmarkStatus>("all");
  const [category, setCategory] = useState("all");

  const categories = [...new Set(benchmarks.map((benchmark) => benchmark.category))];
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return benchmarks.filter((benchmark) => {
      const localized = localizeBenchmark(benchmark, locale);
      const matchesQuery = !normalized || [benchmark.name, benchmark.englishName, benchmark.id, localized.name, localized.category, ...benchmark.tags, ...localized.tags]
        .some((value) => value.toLowerCase().includes(normalized));
      return matchesQuery && (status === "all" || benchmark.status === status) && (category === "all" || benchmark.category === category);
    });
  }, [query, status, category, locale]);

  const scrollToIndex = () => document.getElementById("benchmarks")?.scrollIntoView({ behavior: "smooth" });
  const statusFilters = [["all", t("filter.all")], ["active", t("filter.active")], ["calibrating", t("filter.calibrating")]] as const;

  return (
    <main>
      <section className="hero page-shell">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="live-pip" />{t("hero.eyebrow")}</div>
          <h1>{t("hero.titleA")}<br /><span>{t("hero.titleB")}</span></h1>
          <p className="hero-description">{t("hero.descriptionA")}<br />{t("hero.descriptionB")}</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={scrollToIndex}>{t("hero.cta")}<ArrowDown size={17} /></button>
            <button className="text-button" onClick={onMethodology}>{t("hero.method")}<ArrowUpRight size={16} /></button>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="visual-top"><span>NIGHTBENCH / INDEX</span><span>LIVE</span></div>
          <div className="orbital-system"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="visual-core"><strong>001</strong><span>{t("visual.online")}</span></div><i className="satellite sat-one" /><i className="satellite sat-two" /></div>
          <div className="visual-readout"><span>{t("visual.tasks")}</span><div className="mini-bars">{[38, 62, 45, 76, 55, 88, 68, 96, 72, 100, 82, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><span>{t("visual.possibilities")}</span></div>
        </div>
      </section>

      <section className="stats-strip page-shell" aria-label="Nightbench">
        <div><strong>{String(benchmarks.length).padStart(3, "0")}</strong><span>{t("stats.benches")}</span><small>CURATED BENCHMARKS</small></div>
        <div><strong>{String(uniqueModels).padStart(3, "0")}</strong><span>{t("stats.models")}</span><small>MODELS EVALUATED</small></div>
        <div><strong>{String(totalRuns).padStart(3, "0")}</strong><span>{t("stats.runs")}</span><small>EVALUATION RUNS</small></div>
        <div><strong>100<span>%</span></strong><span>{t("stats.authentic")}</span><small>AUTHENTIC TASKS</small></div>
      </section>

      <section className="benchmark-section page-shell" id="benchmarks">
        <div className="section-heading">
          <div><span className="eyebrow">{t("index.eyebrow")}</span><h2>{t("index.title")}<span className="heading-count">{String(benchmarks.length).padStart(2, "0")}</span></h2></div>
          <p>{t("index.descriptionA")}<br />{t("index.descriptionB")}</p>
        </div>
        <div className="filter-bar">
          <div className="status-tabs" role="group" aria-label={locale === "zh" ? "按状态筛选" : "Filter by status"}>
            {statusFilters.map(([value, label]) => <button key={value} className={status === value ? "selected" : ""} onClick={() => setStatus(value)}>{label}</button>)}
          </div>
          <div className="filter-tools">
            <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("filter.search")} aria-label={t("filter.search")} />{query && <button onClick={() => setQuery("")} aria-label={t("filter.clear")}>×</button>}</label>
            <label className="category-select"><SlidersHorizontal size={15} /><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t("filter.category")}><option value="all">{t("filter.allCategories")}</option>{categories.map((item) => <option value={item} key={item}>{locale === "en" ? benchmarks.find((benchmark) => benchmark.category === item)?.translations.en.category : item}</option>)}</select></label>
          </div>
        </div>
        <div className="benchmark-grid">
          {filtered.map((benchmark) => {
            const localized = localizeBenchmark(benchmark, locale);
            return (
              <button className="benchmark-card" key={benchmark.id} onClick={() => onOpenBenchmark(benchmark.slug)} style={{ "--bench-accent": benchmark.accent } as CSSProperties}>
                <div className="card-grid" aria-hidden="true" />
                <div className="card-header"><span className="bench-id">{benchmark.id}</span><StatusBadge status={benchmark.status} /></div>
                <div className="card-content"><span className="bench-category">{localized.category}<i />{locale === "zh" ? benchmark.language : "ZH-CN"}</span><h3>{benchmark.englishName}<span>{localized.name}</span></h3><p>{localized.description}</p><div className="tag-list">{localized.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
                <div className="card-footer"><span>{t("card.updated")} {benchmark.updatedAt.replaceAll("-", ".")}</span><span className="card-link">{t("card.view")}<ArrowUpRight size={18} /></span></div>
                <span className="card-watermark" aria-hidden="true">{benchmark.id.slice(-2)}</span>
              </button>
            );
          })}
          {filtered.length === 0 && <div className="empty-search"><Search size={28} /><h3>{t("filter.emptyTitle")}</h3><p>{t("filter.emptyDescription")}</p><button className="text-button" onClick={() => { setQuery(""); setStatus("all"); setCategory("all"); }}>{t("filter.reset")}<ArrowRight size={15} /></button></div>}
          <div className="coming-card" aria-label={`${t("coming.titleA")}${t("coming.titleB")}`}><div className="coming-icon">+</div><span className="eyebrow">{t("coming.eyebrow")}</span><h3>{t("coming.titleA")}<br />{t("coming.titleB")}</h3><p>{t("coming.description")}</p><span className="coming-label">{t("coming.label")}</span></div>
        </div>
      </section>

      <section className="manifesto page-shell">
        <span className="eyebrow">{t("manifesto.eyebrow")}</span>
        <p>{t("manifesto.before")}{locale === "en" && " "}<span>{t("manifesto.know")}</span><br />{t("manifesto.after")}{locale === "en" && " "}<span>{t("manifesto.do")}</span></p>
        <div className="manifesto-note"><span>N / 001</span><p>{t("manifesto.note")}</p></div>
      </section>
    </main>
  );
}

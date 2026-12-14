import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check, ChevronDown, Clipboard, Copy, Database, FileText, FlaskConical, MapPin, Search } from "lucide-react";
import { localizeBenchmark, rankResults } from "../data";
import type { Benchmark } from "../data/types";
import { StatusBadge } from "../components/Common";
import { useSettings } from "../context/SettingsContext";

interface BenchmarkPageProps {
  benchmark: Benchmark;
  onBack: () => void;
}

type DetailTab = "leaderboard" | "brief" | "rubric";

export default function BenchmarkPage({ benchmark, onBack }: BenchmarkPageProps) {
  const { locale, t } = useSettings();
  const [tab, setTab] = useState<DetailTab>("leaderboard");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("rank");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const localized = localizeBenchmark(benchmark, locale);

  const results = useMemo(() => {
    const filtered = benchmark.results.filter((result) => `${result.model} ${result.provider}`.toLowerCase().includes(query.trim().toLowerCase()));
    if (sort === "model") return [...filtered].sort((a, b) => a.model.localeCompare(b.model));
    if (sort === "latest") return [...filtered].sort((a, b) => b.evaluatedAt.localeCompare(a.evaluatedAt));
    return rankResults(filtered);
  }, [benchmark.results, query, sort]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(benchmark.prompt);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    window.setTimeout(() => setCopyState("idle"), 1800);
  };

  return (
    <main className="detail-page">
      <section className="detail-hero page-shell">
        <button className="back-link" onClick={onBack}><ArrowLeft size={15} />{t("detail.back")}</button>
        <div className="detail-title-row">
          <div><div className="detail-kicker"><span>{benchmark.id}</span><i />{localized.category}<i />{locale === "zh" ? benchmark.language : "ZH-CN"}</div><h1>{benchmark.englishName}<span>{localized.name}</span></h1><p>{localized.description}</p></div>
          <div className="detail-status"><StatusBadge status={benchmark.status} /><span>VERSION {benchmark.version}</span></div>
        </div>
        <div className="metadata-row">
          {localized.location && <div><MapPin size={16} /><span>{t("detail.location")}</span><strong>{localized.location}</strong></div>}
          <div><FileText size={16} /><span>{t("detail.type")}</span><strong>{t("detail.typeValue")}</strong></div>
          <div><Database size={16} /><span>{t("detail.scale")}</span><strong>{t("detail.scaleValue")}</strong></div>
          <div><CalendarDays size={16} /><span>{t("detail.updated")}</span><strong>{benchmark.updatedAt}</strong></div>
        </div>
      </section>

      <section className="detail-content page-shell">
        <div className="detail-tabs" role="tablist" aria-label={locale === "zh" ? "Bench 详情视图" : "Benchmark detail views"}>
          <button role="tab" aria-selected={tab === "leaderboard"} className={tab === "leaderboard" ? "active" : ""} onClick={() => setTab("leaderboard")}><BarChart3 size={16} />{t("detail.leaderboard")}<span>{benchmark.results.length}</span></button>
          <button role="tab" aria-selected={tab === "brief"} className={tab === "brief" ? "active" : ""} onClick={() => setTab("brief")}><Clipboard size={16} />{t("detail.brief")}</button>
          <button role="tab" aria-selected={tab === "rubric"} className={tab === "rubric" ? "active" : ""} onClick={() => setTab("rubric")}><FlaskConical size={16} />{t("detail.rubric")}<span>{benchmark.criteria.length}</span></button>
        </div>

        {tab === "leaderboard" && <div className="tab-panel leaderboard-panel" role="tabpanel">
          <div className="panel-heading"><div><span className="eyebrow">{t("leaderboard.eyebrow")}</span><h2>{t("leaderboard.title")}</h2></div><p>{t("leaderboard.description")}</p></div>
          <div className="leaderboard-tools">
            <label className="search-field model-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("leaderboard.search")} aria-label={t("leaderboard.search")} /></label>
            <label className="sort-select"><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label={locale === "zh" ? "模型排序方式" : "Sort models"}><option value="rank">{t("leaderboard.sortRank")}</option><option value="model">{t("leaderboard.sortModel")}</option><option value="latest">{t("leaderboard.sortLatest")}</option></select><ChevronDown size={15} /></label>
          </div>
          <div className="table-wrap"><table className="leaderboard-table">
            <thead><tr><th>{t("table.rank")}</th><th>{t("table.model")}</th><th>{t("table.provider")}</th>{benchmark.criteria.map((criterion) => <th key={criterion.id}>{criterion.name}<span>{Math.round(criterion.weight * 100)}%</span></th>)}<th className="score-column">{t("table.score")}<ArrowRight size={12} /></th><th>{t("table.runs")}</th><th>{t("table.date")}</th></tr></thead>
            <tbody>
              {results.map((result, index) => <tr key={result.id}><td><span className={`rank rank-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span></td><td><strong className="model-name">{result.model}</strong><span className="model-id">{result.id}</span></td><td>{result.provider}</td>{benchmark.criteria.map((criterion) => <td key={criterion.id}>{result.scores[criterion.id]?.toFixed(1) ?? "—"}</td>)}<td className="overall-score">{result.overall.toFixed(1)}</td><td>{result.runs}</td><td>{result.evaluatedAt}</td></tr>)}
              {results.length === 0 && <tr className="empty-table-row"><td colSpan={6 + benchmark.criteria.length}><div className="leaderboard-empty"><div className="empty-radar" aria-hidden="true"><i /><i /><span>{query ? <Search size={25} /> : <BarChart3 size={26} />}</span></div><h3>{t(query ? "empty.noModel" : "empty.waiting")}</h3><p>{t(query ? "empty.noModelDescription" : "empty.description")}</p>{!query && <div className="pending-steps"><span className="done"><Check size={12} />{t("empty.promptDone")}</span><i /><span>{t("empty.calibrating")}</span><i /><span>{t("empty.evaluating")}</span></div>}</div></td></tr>}
            </tbody>
          </table></div>
          <div className="table-note"><span><i />{t("table.transparent")}</span><span>LAST UPDATED {benchmark.updatedAt.replaceAll("-", ".")}</span></div>
          <div className="detail-lower-grid">
            <article className="prompt-preview"><div className="preview-label"><span>{t("prompt.original")}</span><button onClick={copyPrompt}>{copyState === "copied" ? <Check size={14} /> : <Copy size={14} />}{t(copyState === "copied" ? "prompt.copied" : copyState === "failed" ? "prompt.failed" : "prompt.copy")}</button></div><blockquote>“{benchmark.prompt}”</blockquote><button className="inline-link" onClick={() => setTab("brief")}>{t("prompt.viewFull")}<ArrowUpRight size={14} /></button></article>
            <article className="protocol-card"><span className="eyebrow">{t("protocol.eyebrow")}</span><h3>{t("protocol.title")}</h3><p>{t("protocol.description")}</p><button className="inline-link" onClick={() => setTab("rubric")}>{t("protocol.view")}<ArrowUpRight size={14} /></button></article>
          </div>
        </div>}

        {tab === "brief" && <div className="tab-panel brief-panel" role="tabpanel">
          <div className="brief-main"><span className="eyebrow">{t("brief.eyebrow")}</span><h2>{t("brief.title")}</h2><p className="section-description">{t("brief.description")}</p><div className="full-prompt"><span className="quote-mark">“</span><blockquote>{benchmark.prompt}</blockquote><button className="copy-prompt-button" onClick={copyPrompt}>{copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}{t(copyState === "copied" ? "brief.copied" : copyState === "failed" ? "brief.failed" : "brief.copy")}</button></div></div>
          <aside className="brief-aside"><span className="eyebrow">TASK CONSTRAINTS</span><h3>{t("brief.constraints")}</h3><ul>{([1, 2, 3, 4] as const).map((number) => <li key={number}><span>0{number}</span>{t(`brief.constraint${number}`)}</li>)}</ul><div className="language-note"><span>{t("brief.language")}</span><strong>{t("brief.languageValue")}</strong></div></aside>
        </div>}

        {tab === "rubric" && <div className="tab-panel rubric-panel" role="tabpanel">
          <div className="panel-heading"><div><span className="eyebrow">{t("rubric.eyebrow")}</span><h2>{t("rubric.title")}</h2></div><p>{t("rubric.weights")}</p></div>
          {benchmark.criteria.length > 0 ? <div className="criteria-list">{benchmark.criteria.map((criterion, index) => <article key={criterion.id}><span className="criterion-index">{String(index + 1).padStart(2, "0")}</span><div><h3>{criterion.name}</h3><p>{criterion.description}</p></div><strong>{Math.round(criterion.weight * 100)}<span>%</span></strong><div className="weight-track"><i style={{ width: `${criterion.weight * 100}%` }} /></div></article>)}</div> : <div className="rubric-empty"><div className="rubric-icon"><FlaskConical size={34} /></div><span className="eyebrow">{t("rubric.emptyEyebrow")}</span><h3>{t("rubric.emptyTitle")}</h3><p>{t("rubric.emptyDescription")}</p><div><span>{t("empty.promptDone")}</span><i className="complete" /><span>{t("rubric.defined")}</span><i /><span>{t("rubric.confirmed")}</span><i /><span>{t("rubric.open")}</span></div></div>}
        </div>}
      </section>
    </main>
  );
}

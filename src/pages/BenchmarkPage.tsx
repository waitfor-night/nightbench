import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check, ChevronDown, Clipboard, Copy, Database, FileText, MapPin, Search } from "lucide-react";
import { localizeBenchmark, rankResults } from "../data";
import type { Benchmark } from "../data/types";
import { StatusBadge } from "../components/Common";
import PricePerformanceChart from "../components/PricePerformanceChart";
import ReferenceSolution from "../components/ReferenceSolution";
import ScoreBarChart from "../components/ScoreBarChart";
import { useSettings } from "../context/SettingsContext";

interface BenchmarkPageProps {
  benchmark: Benchmark;
  onBack: () => void;
}

type DetailTab = "leaderboard" | "brief";

export default function BenchmarkPage({ benchmark, onBack }: BenchmarkPageProps) {
  const { locale, t } = useSettings();
  const [tab, setTab] = useState<DetailTab>("leaderboard");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("rank");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const localized = localizeBenchmark(benchmark, locale);
  const tasks = benchmark.tasks ?? [{ id: "TASK-01", prompt: benchmark.prompt }];
  const rubricReady = benchmark.status === "active";

  const results = useMemo(() => {
    const filtered = benchmark.results.filter((result) => `${result.model} ${result.provider}`.toLowerCase().includes(query.trim().toLowerCase()));
    if (sort === "model") return [...filtered].sort((a, b) => a.model.localeCompare(b.model));
    if (sort === "latest") return [...filtered].sort((a, b) => b.evaluatedAt.localeCompare(a.evaluatedAt));
    return rankResults(filtered);
  }, [benchmark.results, query, sort]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(tasks.map((task) => task.prompt).join("\n\n"));
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    window.setTimeout(() => setCopyState("idle"), 1800);
  };

  const summarizedResults = benchmark.results.filter((result) => result.summary);

  return (
    <main className="detail-page">
      <section className="detail-hero page-shell">
        <button className="back-link" onClick={onBack}><ArrowLeft size={15} />{t("detail.back")}</button>
        <div className="detail-title-row">
          <div><div className="detail-kicker"><span>{benchmark.id}</span><i />{localized.category}<i />{locale === "zh" ? benchmark.language : "ZH-CN"}</div><h1>{benchmark.englishName}<span>{localized.name}</span></h1><p>{localized.description}</p></div>
          <div className="detail-status"><StatusBadge status={benchmark.status} /><span>VERSION {benchmark.version}</span></div>
        </div>
        <div className={localized.location ? "metadata-row" : "metadata-row metadata-three"}>
          {localized.location && <div><MapPin size={16} /><span>{t("detail.location")}</span><strong>{localized.location}</strong></div>}
          <div><FileText size={16} /><span>{t("detail.type")}</span><strong>{t("detail.typeValue")}</strong></div>
          <div><Database size={16} /><span>{t("detail.scale")}</span><strong>{tasks.length} {locale === "zh" ? "个真实任务" : tasks.length === 1 ? "authentic task" : "authentic tasks"}</strong></div>
          <div><CalendarDays size={16} /><span>{t("detail.updated")}</span><strong>{benchmark.updatedAt}</strong></div>
        </div>
      </section>

      <section className="detail-content page-shell">
        <div className="detail-tabs" role="tablist" aria-label={locale === "zh" ? "Bench 详情视图" : "Benchmark detail views"}>
          <button role="tab" aria-selected={tab === "leaderboard"} className={tab === "leaderboard" ? "active" : ""} onClick={() => setTab("leaderboard")}><BarChart3 size={16} />{t("detail.leaderboard")}<span>{benchmark.results.length}</span></button>
          <button role="tab" aria-selected={tab === "brief"} className={tab === "brief" ? "active" : ""} onClick={() => setTab("brief")}><Clipboard size={16} />{t("detail.brief")}</button>
        </div>

        {tab === "leaderboard" && <div className="tab-panel leaderboard-panel" role="tabpanel">
          <div className="panel-heading"><div><span className="eyebrow">{t("leaderboard.eyebrow")}</span><h2>{t("leaderboard.title")}</h2></div><p>{t("leaderboard.description")}</p></div>
          <div className="leaderboard-tools">
            <label className="search-field model-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("leaderboard.search")} aria-label={t("leaderboard.search")} /></label>
            <label className="sort-select"><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label={locale === "zh" ? "模型排序方式" : "Sort models"}><option value="rank">{t("leaderboard.sortRank")}</option><option value="model">{t("leaderboard.sortModel")}</option><option value="latest">{t("leaderboard.sortLatest")}</option></select><ChevronDown size={15} /></label>
          </div>
          <div className="table-wrap"><table className="leaderboard-table">
            <thead><tr><th>{t("table.rank")}</th><th>{t("table.model")}</th><th>{t("table.provider")}</th><th className="score-column">{t("table.score")}<ArrowRight size={12} /></th><th>{t("table.date")}</th></tr></thead>
            <tbody>
              {results.map((result, index) => <tr key={result.id}><td><span className={`rank rank-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span></td><td><strong className="model-name">{result.model}</strong></td><td>{result.provider}</td><td className="overall-score">{result.overall.toFixed(1)}</td><td>{result.evaluatedAt}</td></tr>)}
              {results.length === 0 && <tr className="empty-table-row"><td colSpan={5}><div className="leaderboard-empty"><div className="empty-radar" aria-hidden="true"><i /><i /><span>{query ? <Search size={25} /> : <BarChart3 size={26} />}</span></div><h3>{t(query ? "empty.noModel" : "empty.waiting")}</h3><p>{t(query ? "empty.noModelDescription" : "empty.description")}</p>{!query && <div className="pending-steps"><span className="done"><Check size={12} />{t("empty.promptDone")}</span><i /><span className={rubricReady ? "done" : ""}>{rubricReady && <Check size={12} />}{t(rubricReady ? "empty.calibrating" : "empty.calibratingPending")}</span><i /><span>{t("empty.evaluating")}</span></div>}</div></td></tr>}
            </tbody>
          </table></div>
          <div className="table-note"><span><i />{t("table.transparent")}</span><span>LAST UPDATED {benchmark.updatedAt.replaceAll("-", ".")}</span></div>

          <ScoreBarChart results={benchmark.results} />
          <PricePerformanceChart results={benchmark.results} />

          {summarizedResults.length > 0 && <section className="model-summary-section"><div className="panel-heading"><div><span className="eyebrow">{t("summary.eyebrow")}</span><h2>{t("summary.title")}</h2></div></div><div className="model-summary-grid">{summarizedResults.map((result) => <article className="model-summary-card" key={result.id}><div><strong>{result.model}</strong><span>{result.overall.toFixed(1)}</span></div><span className="summary-label">{t("summary.label")}</span><p>{result.summary?.[locale]}</p></article>)}</div></section>}

          <div className="detail-lower-grid">
            <article className="prompt-preview"><div className="preview-label"><span>{t("prompt.original")}</span><button onClick={copyPrompt}>{copyState === "copied" ? <Check size={14} /> : <Copy size={14} />}{t(copyState === "copied" ? "prompt.copied" : copyState === "failed" ? "prompt.failed" : "prompt.copy")}</button></div><blockquote>“{benchmark.prompt}”</blockquote><button className="inline-link" onClick={() => setTab("brief")}>{t("prompt.viewFull")}<ArrowUpRight size={14} /></button></article>
            <article className="protocol-card"><span className="eyebrow">{t("protocol.eyebrow")}</span><h3>{t("protocol.title")}</h3><p>{t("protocol.description")}</p><button className="inline-link" onClick={() => setTab("brief")}>{t("protocol.view")}<ArrowUpRight size={14} /></button></article>
          </div>
        </div>}

        {tab === "brief" && <div className="tab-panel brief-panel" role="tabpanel">
          <div className="brief-main"><span className="eyebrow">{t("brief.eyebrow")}</span><h2>{t("brief.title")}</h2><p className="section-description">{t("brief.description")}</p><div className="task-prompt-list">{tasks.map((task) => <div className="full-prompt" key={task.id}><span className="quote-mark">“</span><span className="task-prompt-id">{task.id}</span>{task.baseWords && <div className="base-word-row"><span>BASE WORDS</span><strong>{task.baseWords.join(" / ")}</strong></div>}<blockquote>{task.prompt}</blockquote></div>)}</div><button className="copy-prompt-button" onClick={copyPrompt}>{copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}{t(copyState === "copied" ? "brief.copied" : copyState === "failed" ? "brief.failed" : "brief.copy")}</button></div>
          <aside className="brief-aside"><span className="eyebrow">TASK CONSTRAINTS</span><h3>{t("brief.constraints")}</h3><ul>{benchmark.constraints[locale].map((constraint, index) => <li key={constraint}><span>{String(index + 1).padStart(2, "0")}</span>{constraint}</li>)}</ul><div className="language-note"><span>{t("brief.language")}</span><strong>{t("brief.languageValue")}</strong></div>{benchmark.example && <section className="task-example"><span className="eyebrow">EXAMPLE / {benchmark.example.taskId}</span><h3>{locale === "zh" ? "参考示例" : "Reference example"}</h3><p className="example-answer">{benchmark.example.answer}</p><div className="example-matches">{benchmark.example.matches.map((match) => <span key={match.target}><strong>{match.target}</strong><i>→</i>{match.surface}</span>)}</div></section>}</aside>
          {benchmark.referenceSolution && <ReferenceSolution reference={benchmark.referenceSolution} />}
        </div>}
      </section>
    </main>
  );
}

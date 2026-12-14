import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, CalendarDays, Check, ChevronDown, Clipboard, Copy, Database, FileText, FlaskConical, MapPin, Search } from "lucide-react";
import { rankResults } from "../data";
import type { Benchmark } from "../data/types";
import { StatusBadge } from "../components/Common";

interface BenchmarkPageProps {
  benchmark: Benchmark;
  onBack: () => void;
}

type DetailTab = "leaderboard" | "brief" | "rubric";

export default function BenchmarkPage({ benchmark, onBack }: BenchmarkPageProps) {
  const [tab, setTab] = useState<DetailTab>("leaderboard");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("rank");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const results = useMemo(() => {
    const filtered = benchmark.results.filter((result) =>
      `${result.model} ${result.provider}`.toLowerCase().includes(query.trim().toLowerCase()),
    );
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
        <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> 返回 Bench 索引</button>
        <div className="detail-title-row">
          <div>
            <div className="detail-kicker"><span>{benchmark.id}</span><i />{benchmark.category}<i />{benchmark.language}</div>
            <h1>{benchmark.englishName}<span>{benchmark.name}</span></h1>
            <p>{benchmark.description}</p>
          </div>
          <div className="detail-status"><StatusBadge status={benchmark.status} /><span>VERSION {benchmark.version}</span></div>
        </div>
        <div className="metadata-row">
          {benchmark.location && <div><MapPin size={16} /><span>任务地点</span><strong>{benchmark.location}</strong></div>}
          <div><FileText size={16} /><span>任务类型</span><strong>开放式生成</strong></div>
          <div><Database size={16} /><span>题面规模</span><strong>1 个真实任务</strong></div>
          <div><CalendarDays size={16} /><span>最近更新</span><strong>{benchmark.updatedAt}</strong></div>
        </div>
      </section>

      <section className="detail-content page-shell">
        <div className="detail-tabs" role="tablist" aria-label="Bench 详情视图">
          <button role="tab" aria-selected={tab === "leaderboard"} className={tab === "leaderboard" ? "active" : ""} onClick={() => setTab("leaderboard")}><BarChart3 size={16} />排行榜<span>{benchmark.results.length}</span></button>
          <button role="tab" aria-selected={tab === "brief"} className={tab === "brief" ? "active" : ""} onClick={() => setTab("brief")}><Clipboard size={16} />任务题面</button>
          <button role="tab" aria-selected={tab === "rubric"} className={tab === "rubric" ? "active" : ""} onClick={() => setTab("rubric")}><FlaskConical size={16} />评分标准<span>{benchmark.criteria.length}</span></button>
        </div>

        {tab === "leaderboard" && (
          <div className="tab-panel leaderboard-panel" role="tabpanel">
            <div className="panel-heading"><div><span className="eyebrow">MODEL STANDINGS</span><h2>模型排行榜</h2></div><p>按综合得分排序 · 分数范围 0–100</p></div>
            <div className="leaderboard-tools">
              <label className="search-field model-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索模型或提供方…" aria-label="搜索模型或提供方" /></label>
              <label className="sort-select"><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="模型排序方式"><option value="rank">按综合得分</option><option value="model">按模型名称</option><option value="latest">按评测日期</option></select><ChevronDown size={15} /></label>
            </div>
            <div className="table-wrap">
              <table className="leaderboard-table">
                <thead><tr><th>排名</th><th>模型</th><th>提供方</th>{benchmark.criteria.map((criterion) => <th key={criterion.id}>{criterion.name}<span>{Math.round(criterion.weight * 100)}%</span></th>)}<th className="score-column">综合得分 <ArrowRight size={12} /></th><th>运行</th><th>评测日期</th></tr></thead>
                <tbody>
                  {results.map((result, index) => (
                    <tr key={result.id}><td><span className={`rank rank-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span></td><td><strong className="model-name">{result.model}</strong><span className="model-id">{result.id}</span></td><td>{result.provider}</td>{benchmark.criteria.map((criterion) => <td key={criterion.id}>{result.scores[criterion.id]?.toFixed(1) ?? "—"}</td>)}<td className="overall-score">{result.overall.toFixed(1)}</td><td>{result.runs}</td><td>{result.evaluatedAt}</td></tr>
                  ))}
                  {results.length === 0 && (
                    <tr className="empty-table-row"><td colSpan={6 + benchmark.criteria.length}>
                      <div className="leaderboard-empty"><div className="empty-radar" aria-hidden="true"><i /><i /><span>{query ? <Search size={25} /> : <BarChart3 size={26} />}</span></div><h3>{query ? "没有匹配的模型" : "等待首轮模型评测"}</h3><p>{query ? "调整关键词，查看其他已收录模型。" : "评分标准与模型结果录入后，这里将自动生成可比较的排名。"}</p>{!query && <div className="pending-steps"><span className="done"><Check size={12} />题面已收录</span><i /><span>评分校准</span><i /><span>模型评测</span></div>}</div>
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-note"><span><i /> 数据透明，逐次留痕</span><span>LAST UPDATED {benchmark.updatedAt.replaceAll("-", ".")}</span></div>
            <div className="detail-lower-grid">
              <article className="prompt-preview"><div className="preview-label"><span>THE ORIGINAL PROMPT</span><button onClick={copyPrompt}>{copyState === "copied" ? <Check size={14} /> : <Copy size={14} />}{copyState === "copied" ? "已复制" : copyState === "failed" ? "复制失败" : "复制题面"}</button></div><blockquote>“{benchmark.prompt}”</blockquote><button className="inline-link" onClick={() => setTab("brief")}>查看完整任务说明 <ArrowUpRight size={14} /></button></article>
              <article className="protocol-card"><span className="eyebrow">EVALUATION PROTOCOL</span><h3>同一题面，统一标准。</h3><p>所有待测模型将使用完全相同的原始输入。评分标准公开后，逐维度展示模型表现。</p><button className="inline-link" onClick={() => setTab("rubric")}>查看评分框架 <ArrowUpRight size={14} /></button></article>
            </div>
          </div>
        )}

        {tab === "brief" && (
          <div className="tab-panel brief-panel" role="tabpanel">
            <div className="brief-main">
              <span className="eyebrow">ORIGINAL INPUT / VERBATIM</span><h2>任务题面</h2><p className="section-description">保留用户原始表达，不增加系统提示，不补充隐含条件。</p>
              <div className="full-prompt"><span className="quote-mark">“</span><blockquote>{benchmark.prompt}</blockquote><button className="copy-prompt-button" onClick={copyPrompt}>{copyState === "copied" ? <Check size={16} /> : <Copy size={16} />}{copyState === "copied" ? "已复制到剪贴板" : copyState === "failed" ? "复制失败，请手动复制" : "复制原始题面"}</button></div>
            </div>
            <aside className="brief-aside"><span className="eyebrow">TASK CONSTRAINTS</span><h3>题面中的显式约束</h3><ul><li><span>01</span>不能联网，依赖模型已有知识</li><li><span>02</span>场景为成都街头晚间摆摊</li><li><span>03</span>输出中只保留菜单内容</li><li><span>04</span>菜单必须整理为表格</li></ul><div className="language-note"><span>INPUT LANGUAGE</span><strong>简体中文 / zh-CN</strong></div></aside>
          </div>
        )}

        {tab === "rubric" && (
          <div className="tab-panel rubric-panel" role="tabpanel">
            <div className="panel-heading"><div><span className="eyebrow">SCORING RUBRIC</span><h2>评分标准</h2></div><p>所有维度权重合计为 100%</p></div>
            {benchmark.criteria.length > 0 ? <div className="criteria-list">{benchmark.criteria.map((criterion, index) => <article key={criterion.id}><span className="criterion-index">{String(index + 1).padStart(2, "0")}</span><div><h3>{criterion.name}</h3><p>{criterion.description}</p></div><strong>{Math.round(criterion.weight * 100)}<span>%</span></strong><div className="weight-track"><i style={{ width: `${criterion.weight * 100}%` }} /></div></article>)}</div> : <div className="rubric-empty"><div className="rubric-icon"><FlaskConical size={34} /></div><span className="eyebrow">RUBRIC UNDER CONSTRUCTION</span><h3>评分框架正在校准</h3><p>标准确认后，将在这里展示每个评分维度、定义与权重。<br />在标准锁定之前，不生成模型名次。</p><div><span>题面收录</span><i className="complete" /><span>标准定义</span><i /><span>权重确认</span><i /><span>开放排名</span></div></div>}
          </div>
        )}
      </section>
    </main>
  );
}

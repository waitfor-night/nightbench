import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import { benchmarks, totalRuns, uniqueModels } from "../data";
import type { BenchmarkStatus } from "../data/types";
import { StatusBadge } from "../components/Common";

interface OverviewProps {
  onOpenBenchmark: (slug: string) => void;
  onMethodology: () => void;
}

export default function Overview({ onOpenBenchmark, onMethodology }: OverviewProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | BenchmarkStatus>("all");
  const [category, setCategory] = useState("all");

  const categories = [...new Set(benchmarks.map((benchmark) => benchmark.category))];
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return benchmarks.filter((benchmark) => {
      const matchesQuery = !normalized || [benchmark.name, benchmark.englishName, benchmark.id, ...benchmark.tags]
        .some((value) => value.toLowerCase().includes(normalized));
      return matchesQuery && (status === "all" || benchmark.status === status) &&
        (category === "all" || benchmark.category === category);
    });
  }, [query, status, category]);

  const scrollToIndex = () => document.getElementById("benchmarks")?.scrollIntoView({ behavior: "smooth" });

  return (
    <main>
      <section className="hero page-shell">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="live-pip" /> INDEPENDENT AI EVALUATION <span>/</span> EST. 2026</div>
          <h1>Real tasks.<br /><span>Real signals.</span></h1>
          <p className="hero-description">一个持续生长的个人 AI 基准实验室。<br />把模型带进真实生活，用同一把尺，看见真正的差异。</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={scrollToIndex}>探索 Benchmarks <ArrowDown size={17} /></button>
            <button className="text-button" onClick={onMethodology}>我们如何评测 <ArrowUpRight size={16} /></button>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="visual-top"><span>NIGHTBENCH / INDEX</span><span>LIVE</span></div>
          <div className="orbital-system">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="visual-core"><strong>001</strong><span>BENCHMARK<br />ONLINE</span></div>
            <i className="satellite sat-one" /><i className="satellite sat-two" />
          </div>
          <div className="visual-readout"><span>CURATED TASKS</span><div className="mini-bars">{[38, 62, 45, 76, 55, 88, 68, 96, 72, 100, 82, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div><span>∞ POSSIBILITIES</span></div>
        </div>
      </section>

      <section className="stats-strip page-shell" aria-label="Nightbench 统计">
        <div><strong>{String(benchmarks.length).padStart(3, "0")}</strong><span>精选 Bench</span><small>CURATED BENCHMARKS</small></div>
        <div><strong>{String(uniqueModels).padStart(3, "0")}</strong><span>已评模型</span><small>MODELS EVALUATED</small></div>
        <div><strong>{String(totalRuns).padStart(3, "0")}</strong><span>评测运行</span><small>EVALUATION RUNS</small></div>
        <div><strong>100<span>%</span></strong><span>真实任务</span><small>AUTHENTIC TASKS</small></div>
      </section>

      <section className="benchmark-section page-shell" id="benchmarks">
        <div className="section-heading">
          <div><span className="eyebrow">EXPLORE THE COLLECTION</span><h2>Benchmark index<span className="heading-count">{String(benchmarks.length).padStart(2, "0")}</span></h2></div>
          <p>从日常决策到专业挑战，<br />每个任务都指向一种真实能力。</p>
        </div>

        <div className="filter-bar">
          <div className="status-tabs" role="group" aria-label="按状态筛选">
            {([['all', '全部'], ['active', '持续评测'], ['calibrating', '校准中']] as const).map(([value, label]) => (
              <button key={value} className={status === value ? "selected" : ""} onClick={() => setStatus(value)}>{label}</button>
            ))}
          </div>
          <div className="filter-tools">
            <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索 Bench…" aria-label="搜索 Bench" />{query && <button onClick={() => setQuery("")} aria-label="清空搜索">×</button>}</label>
            <label className="category-select"><SlidersHorizontal size={15} /><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="按领域筛选"><option value="all">全部领域</option>{categories.map((item) => <option value={item} key={item}>{item}</option>)}</select></label>
          </div>
        </div>

        <div className="benchmark-grid">
          {filtered.map((benchmark) => (
            <button className="benchmark-card" key={benchmark.id} onClick={() => onOpenBenchmark(benchmark.slug)} style={{ "--bench-accent": benchmark.accent } as React.CSSProperties}>
              <div className="card-grid" aria-hidden="true" />
              <div className="card-header"><span className="bench-id">{benchmark.id}</span><StatusBadge status={benchmark.status} /></div>
              <div className="card-content">
                <span className="bench-category">{benchmark.category} <i /> {benchmark.language}</span>
                <h3>{benchmark.englishName}<span>{benchmark.name}</span></h3>
                <p>{benchmark.description}</p>
                <div className="tag-list">{benchmark.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              </div>
              <div className="card-footer"><span>UPDATED {benchmark.updatedAt.replaceAll("-", ".")}</span><span className="card-link">查看排行榜 <ArrowUpRight size={18} /></span></div>
              <span className="card-watermark" aria-hidden="true">{benchmark.id.slice(-2)}</span>
            </button>
          ))}
          {filtered.length === 0 && <div className="empty-search"><Search size={28} /><h3>没有匹配的 Bench</h3><p>试试其他关键词或清除筛选条件。</p><button className="text-button" onClick={() => { setQuery(""); setStatus("all"); setCategory("all"); }}>重置筛选 <ArrowRight size={15} /></button></div>}
          <div className="coming-card" aria-label="更多 Bench 即将加入">
            <div className="coming-icon">+</div><span className="eyebrow">THE NEXT SIGNAL</span><h3>下一个真实问题，<br />正在路上。</h3><p>更多私人 Bench 将持续汇入这里。</p><span className="coming-label">COMING SOON</span>
          </div>
        </div>
      </section>

      <section className="manifesto page-shell">
        <span className="eyebrow">WHY NIGHTBENCH?</span>
        <p>不只看模型<span>知道什么</span>，<br />更看它能把事情<span>做得多好。</span></p>
        <div className="manifesto-note"><span>N / 001</span><p>小任务也能产生有价值的信号。<br />一次摆摊前的提问，就是一次真实评测。</p></div>
      </section>
    </main>
  );
}

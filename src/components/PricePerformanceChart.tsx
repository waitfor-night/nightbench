import { useMemo, useState } from "react";
import type { ModelResult } from "../data/types";
import { useSettings } from "../context/SettingsContext";

const WIDTH = 1000;
const HEIGHT = 430;
const MARGIN = { top: 34, right: 30, bottom: 62, left: 68 };

export default function PricePerformanceChart({ results }: { results: ModelResult[] }) {
  const { t } = useSettings();
  const [activeId, setActiveId] = useState<string | null>(null);
  const priced = useMemo(() => results.filter((result) => result.generationCost && result.generationCost.amount > 0), [results]);
  const active = priced.find((result) => result.id === activeId);

  const chart = useMemo(() => {
    if (priced.length === 0) return null;
    const costs = priced.map((result) => result.generationCost!.amount);
    const scores = priced.map((result) => result.overall);
    const minCost = Math.min(...costs);
    const maxCost = Math.max(...costs);
    const minLog = Math.log10(minCost) - 0.12;
    const maxLog = Math.log10(maxCost) + 0.12;
    const minScore = Math.max(0, Math.floor((Math.min(...scores) - 8) / 10) * 10);
    const maxScore = Math.min(100, Math.ceil((Math.max(...scores) + 4) / 10) * 10);
    const x = (cost: number) => MARGIN.left + ((Math.log10(cost) - minLog) / (maxLog - minLog)) * (WIDTH - MARGIN.left - MARGIN.right);
    const y = (score: number) => MARGIN.top + (1 - (score - minScore) / (maxScore - minScore)) * (HEIGHT - MARGIN.top - MARGIN.bottom);
    const sorted = [...priced].sort((a, b) => a.generationCost!.amount - b.generationCost!.amount || b.overall - a.overall);
    const frontier = [];
    let bestScore = -Infinity;
    for (const result of sorted) {
      if (result.overall > bestScore) {
        frontier.push(result);
        bestScore = result.overall;
      }
    }
    const ticks = Array.from({ length: 5 }, (_, index) => 10 ** (minLog + (index / 4) * (maxLog - minLog)));
    const scoreTicks = Array.from({ length: 5 }, (_, index) => minScore + (index / 4) * (maxScore - minScore));
    return { frontier, x, y, ticks, scoreTicks, minScore, maxScore };
  }, [priced]);

  if (!chart) return null;
  const currency = priced[0].generationCost!.currency;
  const formatCost = (value: number) => `${currency === "USD" ? "$" : "¥"}${value < 0.01 ? value.toFixed(4) : value < 1 ? value.toFixed(3) : value.toFixed(2)}`;

  return (
    <section className="price-chart-section">
      <div className="panel-heading"><div><span className="eyebrow">{t("chart.eyebrow")}</span><h2>{t("chart.title")}</h2></div><p>{t("chart.description")}</p></div>
      <div className="chart-card">
        <div className="chart-readout" aria-live="polite">
          {active ? <><strong>{active.model}</strong><span>{formatCost(active.generationCost!.amount)} · {active.overall.toFixed(1)}</span></> : <span>{t("chart.hover")}</span>}
        </div>
        <svg className="price-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t("chart.title")}>
          {chart.ticks.map((tick) => <g key={tick}><line className="chart-grid" x1={chart.x(tick)} x2={chart.x(tick)} y1={MARGIN.top} y2={HEIGHT - MARGIN.bottom} /><text className="chart-tick" x={chart.x(tick)} y={HEIGHT - MARGIN.bottom + 25} textAnchor="middle">{formatCost(tick)}</text></g>)}
          {chart.scoreTicks.map((tick) => <g key={tick}><line className="chart-grid" x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={chart.y(tick)} y2={chart.y(tick)} /><text className="chart-tick" x={MARGIN.left - 13} y={chart.y(tick) + 4} textAnchor="end">{tick.toFixed(0)}</text></g>)}
          <line className="chart-axis" x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={HEIGHT - MARGIN.bottom} y2={HEIGHT - MARGIN.bottom} />
          <line className="chart-axis" x1={MARGIN.left} x2={MARGIN.left} y1={MARGIN.top} y2={HEIGHT - MARGIN.bottom} />
          <text className="chart-axis-label" x={(WIDTH + MARGIN.left - MARGIN.right) / 2} y={HEIGHT - 12} textAnchor="middle">{t("chart.xAxis")}</text>
          <text className="chart-axis-label" transform={`translate(18 ${(HEIGHT + MARGIN.top - MARGIN.bottom) / 2}) rotate(-90)`} textAnchor="middle">{t("chart.yAxis")}</text>
          {chart.frontier.length > 1 && <polyline className="frontier-line" points={chart.frontier.map((result) => `${chart.x(result.generationCost!.amount)},${chart.y(result.overall)}`).join(" ")} />}
          {priced.map((result) => {
            const frontierIndex = chart.frontier.findIndex((item) => item.id === result.id);
            const isFrontier = frontierIndex >= 0;
            const isLastFrontier = frontierIndex === chart.frontier.length - 1;
            const x = chart.x(result.generationCost!.amount);
            const y = chart.y(result.overall);
            return <g key={result.id} className={isFrontier ? "chart-point frontier-point" : "chart-point"} tabIndex={0} role="button" aria-label={`${result.model}, ${formatCost(result.generationCost!.amount)}, ${result.overall}`} onMouseEnter={() => setActiveId(result.id)} onMouseLeave={() => setActiveId(null)} onFocus={() => setActiveId(result.id)} onBlur={() => setActiveId(null)}>
              <circle cx={x} cy={y} r={isFrontier ? 7 : 5} />
              {isFrontier && <text x={isLastFrontier ? x + 10 : x - 10} y={y - 11} textAnchor={isLastFrontier ? "start" : "end"}>{result.model}</text>}
              <title>{`${result.model} · ${formatCost(result.generationCost!.amount)} · ${result.overall}`}</title>
            </g>;
          })}
        </svg>
        <div className="chart-legend"><span><i className="legend-frontier" />{t("chart.frontier")}</span><span><i className="legend-model" />{t("chart.models")}</span><span>{t("chart.logScale")}</span></div>
        {priced.length < results.length && <div className="chart-missing">{results.length - priced.length} {t("chart.missing")}</div>}
      </div>
    </section>
  );
}

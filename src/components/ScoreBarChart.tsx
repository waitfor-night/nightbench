import type { ModelResult } from "../data/types";
import { useSettings } from "../context/SettingsContext";

export default function ScoreBarChart({ results }: { results: ModelResult[] }) {
  const { t } = useSettings();
  if (results.length === 0) return null;
  const sorted = [...results].sort((a, b) => b.overall - a.overall);
  const width = 1000;
  const rowHeight = 43;
  const height = 48 + sorted.length * rowHeight;
  const labelWidth = 230;
  const scoreWidth = 80;
  const barWidth = width - labelWidth - scoreWidth - 40;

  return (
    <section className="score-chart-section">
      <div className="panel-heading"><div><span className="eyebrow">{t("bars.eyebrow")}</span><h2>{t("bars.title")}</h2></div><p>{t("bars.description")}</p></div>
      <div className="score-chart-card">
        <svg className="score-bar-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={t("bars.title")}>
          <text className="score-chart-axis" x={labelWidth} y={22}>0</text><text className="score-chart-axis" x={labelWidth + barWidth / 2} y={22} textAnchor="middle">50</text><text className="score-chart-axis" x={labelWidth + barWidth} y={22} textAnchor="end">100</text>
          {sorted.map((result, index) => {
            const y = 48 + index * rowHeight;
            return <g key={result.id}>
              <text className="score-bar-model" x={16} y={y + 14}>{result.model}</text>
              <text className="score-bar-provider" x={16} y={y + 28}>{result.provider}</text>
              <rect className="score-bar-track" x={labelWidth} y={y} width={barWidth} height={22} rx={4} />
              <rect className={index === 0 ? "score-bar-value top" : "score-bar-value"} x={labelWidth} y={y} width={Math.max(1, barWidth * result.overall / 100)} height={22} rx={4} />
              <text className="score-bar-number" x={width - 18} y={y + 16} textAnchor="end">{result.overall.toFixed(1)}</text>
              <title>{`${result.model} · ${result.overall}`}</title>
            </g>;
          })}
        </svg>
      </div>
    </section>
  );
}

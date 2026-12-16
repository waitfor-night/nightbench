import type { ReferenceSolution as ReferenceSolutionData } from "../data/types";
import { useSettings } from "../context/SettingsContext";

export default function ReferenceSolution({ reference }: { reference: ReferenceSolutionData }) {
  const { locale } = useSettings();
  const itemCount = reference.categories.reduce((total, category) => total + category.items.length, 0);

  return (
    <section className="reference-solution" aria-labelledby="reference-solution-title">
      <div className="reference-heading">
        <div>
          <span className="eyebrow">REFERENCE SOLUTION</span>
          <h2 id="reference-solution-title">{locale === "zh" ? "参考解 · 真实烧烤菜单" : "Reference solution · Authentic BBQ menu"}</h2>
        </div>
        <div className="reference-source">
          <span>{locale === "zh" ? "来源文件" : "SOURCE FILE"}</span>
          <strong>{reference.source}</strong>
          <small>{itemCount} {locale === "zh" ? "道菜" : "items"}</small>
        </div>
      </div>
      <p className="reference-note"><span>PRICE BENCHMARK</span>{reference.note[locale]}</p>
      <div className="reference-menu-grid">
        {reference.categories.map((category) => (
          <article className="reference-category" key={category.name.en}>
            <div className="reference-category-heading">
              <h3>{category.name[locale]}</h3>
              <span>{String(category.items.length).padStart(2, "0")} ITEMS</span>
            </div>
            <table>
              <thead><tr><th>{locale === "zh" ? "菜名" : "Item"}</th><th>{locale === "zh" ? "价格" : "Price"}</th></tr></thead>
              <tbody>
                {category.items.map((item) => <tr key={item.name.zh}><td>{item.name[locale]}</td><td>{item.price[locale]}</td></tr>)}
              </tbody>
            </table>
          </article>
        ))}
      </div>
    </section>
  );
}

import { useCallback, useEffect, useState } from "react";
import { Footer, Header, MethodologyModal } from "./components/Common";
import { getBenchmark } from "./data";
import Overview from "./pages/Overview";
import BenchmarkPage from "./pages/BenchmarkPage";
import { useSettings } from "./context/SettingsContext";

type Route = { page: "overview" } | { page: "benchmark"; slug: string };

function readRoute(): Route {
  const match = window.location.hash.match(/^#\/benchmarks\/([^/]+)$/);
  return match ? { page: "benchmark", slug: match[1] } : { page: "overview" };
}

export default function App() {
  const { t } = useSettings();
  const [route, setRoute] = useState<Route>(readRoute);
  const [showMethodology, setShowMethodology] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const goHome = useCallback(() => {
    if (window.location.hash) window.location.hash = "/";
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goToBenchmarks = useCallback(() => {
    if (window.location.hash && window.location.hash !== "#/") {
      window.location.hash = "/";
      window.setTimeout(() => document.getElementById("benchmarks")?.scrollIntoView({ behavior: "smooth" }), 50);
    } else {
      document.getElementById("benchmarks")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const openMethodology = useCallback(() => setShowMethodology(true), []);
  const closeMethodology = useCallback(() => setShowMethodology(false), []);
  const benchmark = route.page === "benchmark" ? getBenchmark(route.slug) : undefined;

  return (
    <div className="app">
      <Header onHome={goHome} onBenchmarks={goToBenchmarks} onMethodology={openMethodology} current={route.page} />
      {route.page === "overview" && <Overview onOpenBenchmark={(slug) => { window.location.hash = `/benchmarks/${slug}`; }} onMethodology={openMethodology} />}
      {route.page === "benchmark" && benchmark && <BenchmarkPage benchmark={benchmark} onBack={goToBenchmarks} />}
      {route.page === "benchmark" && !benchmark && <main className="not-found page-shell"><span className="eyebrow">{t("notFound.eyebrow")}</span><h1>{t("notFound.title")}</h1><button className="primary-button" onClick={goHome}>{t("notFound.action")}</button></main>}
      <Footer onHome={goHome} />
      {showMethodology && <MethodologyModal onClose={closeMethodology} />}
    </div>
  );
}

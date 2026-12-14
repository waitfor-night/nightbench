import { useCallback, useEffect, useState } from "react";
import { Footer, Header, MethodologyModal } from "./components/Common";
import { getBenchmark } from "./data";
import Overview from "./pages/Overview";
import BenchmarkPage from "./pages/BenchmarkPage";

type Route = { page: "overview" } | { page: "benchmark"; slug: string };

function readRoute(): Route {
  const match = window.location.hash.match(/^#\/benchmarks\/([^/]+)$/);
  return match ? { page: "benchmark", slug: match[1] } : { page: "overview" };
}

export default function App() {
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
      {route.page === "benchmark" && !benchmark && <main className="not-found page-shell"><span className="eyebrow">404 / SIGNAL LOST</span><h1>找不到这个 Bench。</h1><button className="primary-button" onClick={goHome}>返回总览</button></main>}
      <Footer onHome={goHome} />
      {showMethodology && <MethodologyModal onClose={closeMethodology} />}
    </div>
  );
}

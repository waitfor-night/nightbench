import { bbqBenchmark } from "./benchmarks/bbq";
import { tokenBreakerBenchmark } from "./benchmarks/token-breaker";
import type { Benchmark, ModelResult } from "./types";

export const benchmarks: Benchmark[] = [bbqBenchmark, tokenBreakerBenchmark];

export const allResults = benchmarks.flatMap((benchmark) =>
  benchmark.results.map((result) => ({ ...result, benchmark })),
);

export const totalRuns = benchmarks.reduce(
  (total, benchmark) =>
    total + benchmark.results.reduce((sum, result) => sum + result.runs, 0),
  0,
);

export const uniqueModels = new Set(
  benchmarks.flatMap((benchmark) => benchmark.results.map((result) => result.model)),
).size;

export function getBenchmark(slug: string) {
  return benchmarks.find((benchmark) => benchmark.slug === slug);
}

export function localizeBenchmark(benchmark: Benchmark, locale: "zh" | "en") {
  if (locale === "en") return benchmark.translations.en;
  return {
    name: benchmark.name,
    category: benchmark.category,
    description: benchmark.description,
    location: benchmark.location,
    tags: benchmark.tags,
  };
}

export function rankResults(results: ModelResult[]) {
  return [...results].sort((a, b) => b.overall - a.overall);
}

export type { Benchmark, ModelResult } from "./types";

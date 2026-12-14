export type BenchmarkStatus = "active" | "calibrating" | "draft";

export interface ScoreCriterion {
  id: string;
  name: string;
  description: string;
  weight: number;
}

export interface ModelResult {
  id: string;
  model: string;
  provider: string;
  overall: number;
  scores: Record<string, number>;
  runs: number;
  evaluatedAt: string;
  output?: string;
}

export interface LocalizedBenchmark {
  name: string;
  category: string;
  description: string;
  location?: string;
  tags: string[];
}

export interface Benchmark {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  category: string;
  description: string;
  prompt: string;
  location?: string;
  language: string;
  version: string;
  status: BenchmarkStatus;
  createdAt: string;
  updatedAt: string;
  accent: string;
  tags: string[];
  translations: {
    en: LocalizedBenchmark;
  };
  criteria: ScoreCriterion[];
  results: ModelResult[];
}

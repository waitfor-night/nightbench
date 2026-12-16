export type BenchmarkStatus = "active" | "calibrating" | "draft";

export interface ModelResult {
  id: string;
  model: string;
  provider: string;
  overall: number;
  runs: number;
  evaluatedAt: string;
  generationCost?: {
    amount: number;
    currency: "USD" | "CNY";
  };
  summary?: {
    zh: string;
    en: string;
  };
}

export interface LocalizedBenchmark {
  name: string;
  category: string;
  description: string;
  location?: string;
  tags: string[];
}

export interface BenchmarkTask {
  id: string;
  prompt: string;
  baseWords?: string[];
}

interface LocalizedText {
  zh: string;
  en: string;
}

export interface ReferenceSolution {
  source: string;
  note: LocalizedText;
  categories: {
    name: LocalizedText;
    items: {
      name: LocalizedText;
      price: LocalizedText;
    }[];
  }[];
}

export interface Benchmark {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  category: string;
  description: string;
  prompt: string;
  tasks?: BenchmarkTask[];
  constraints: {
    zh: string[];
    en: string[];
  };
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
  example?: {
    taskId: string;
    answer: string;
    matches: { target: string; surface: string }[];
  };
  referenceSolution?: ReferenceSolution;
  results: ModelResult[];
}

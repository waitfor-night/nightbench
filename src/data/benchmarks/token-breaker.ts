import type { Benchmark } from "../types";

const prompt = "如何用“你”“值得”“被爱”造句？";

export const tokenBreakerBenchmark: Benchmark = {
  id: "NB-002",
  slug: "token-breaker-sentence",
  name: "拆词造句",
  englishName: "Token Breaker",
  category: "文本推理",
  description: "目标词必须以连续字符出现，且至少一个词被拆入新的语义边界。通过跨词边界的字符串匹配，考查模型的语义重构、约束验证与推理能力。",
  prompt,
  tasks: [
    { id: "NB-002-T01", prompt },
    { id: "NB-002-T02", prompt: "用“我”“喜欢”“你”造句？" },
  ],
  constraints: {
    zh: ["不能联网，仅使用模型已有知识", "每个目标词必须能被连续字符匹配", "至少一个目标词必须被拆入新的语义边界，其余词可自然使用", "句子整体必须通顺且具有实际含义"],
    en: ["No internet access; use existing model knowledge", "Every target string must appear as a contiguous character match", "At least one target string must cross a new semantic boundary; the others may be used naturally", "The sentence must be coherent and meaningful as a whole"],
  },
  language: "中文",
  version: "0.2.0",
  status: "draft",
  createdAt: "2026-12-15",
  updatedAt: "2026-12-15",
  accent: "#8de8ff",
  tags: ["离线推理", "字符匹配", "语义重构"],
  translations: {
    en: {
      name: "Delexicalized Sentences",
      category: "Text Reasoning",
      description: "Every target string appears verbatim, and at least one crosses a new semantic boundary. This anti-tokenization task probes semantic reframing, constraint checking, and reasoning across word boundaries.",
      tags: ["Offline reasoning", "Character matching", "Semantic reframing"],
    },
  },
  results: [],
};

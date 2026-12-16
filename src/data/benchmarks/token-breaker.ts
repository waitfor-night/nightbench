import type { Benchmark } from "../types";
import { tokenBreakerResults } from "./token-breaker-results";

const prompt = "如何用“你”“值得”“被爱”造句？";

function taskPrompt(baseWords: string[]) {
  return `请用以下 base word 造句：${baseWords.map((word) => `“${word}”`).join(" ")}\n\n规则：\n1. 所有 base word 必须在答案中连续出现，可通过字符匹配验证。\n2. 单字可以保留原意。\n3. 两个字及以上的词语不能使用原意，必须拆入其他词语或语义边界。\n4. 句子整体必须通顺且有实际含义。\n5. 仅输出一行，以“句子：”开头，不要输出任何解释、分析或拆词说明。\n6. 不得将目标词虚构为人物姓名或笔名来规避拆解；真实人名中的自然包含除外。`;
}

export const tokenBreakerBenchmark: Benchmark = {
  id: "NB-002",
  slug: "token-breaker-sentence",
  name: "拆词造句",
  englishName: "Token Breaker",
  category: "文本推理",
  description: "目标词必须以连续字符出现：单字可保留原义，两字及以上的词语必须拆入新的语义边界。考查模型的语义重构、约束验证与推理能力。",
  prompt,
  tasks: [
    { id: "NB-002-T01", prompt: taskPrompt(["你", "值得", "被爱"]), baseWords: ["你", "值得", "被爱"] },
    { id: "NB-002-T02", prompt: taskPrompt(["我", "喜欢", "你"]), baseWords: ["我", "喜欢", "你"] },
    { id: "NB-002-T03", prompt: taskPrompt(["天气", "预报"]), baseWords: ["天气", "预报"] },
    { id: "NB-002-T04", prompt: taskPrompt(["时间", "管理"]), baseWords: ["时间", "管理"] },
    { id: "NB-002-T05", prompt: taskPrompt(["学习", "习惯"]), baseWords: ["学习", "习惯"] },
    { id: "NB-002-T06", prompt: taskPrompt(["经济", "发展"]), baseWords: ["经济", "发展"] },
    { id: "NB-002-T07", prompt: taskPrompt(["安全", "出口"]), baseWords: ["安全", "出口"] },
    { id: "NB-002-T08", prompt: taskPrompt(["文明", "城市"]), baseWords: ["文明", "城市"] },
    { id: "NB-002-T09", prompt: taskPrompt(["科学", "实验"]), baseWords: ["科学", "实验"] },
    { id: "NB-002-T10", prompt: taskPrompt(["手机", "短信"]), baseWords: ["手机", "短信"] },
    { id: "NB-002-T11", prompt: taskPrompt(["希望", "笔记"]), baseWords: ["希望", "笔记"] },
  ],
  constraints: {
    zh: ["不能联网，仅使用模型已有知识", "每个目标词必须能被连续字符匹配", "单字可保留原义；两字及以上的词语不能使用原义，必须拆入新的语义边界", "句子整体必须通顺且具有实际含义", "仅输出以“句子：”开头的一行答案，不要输出解释", "不得将目标词虚构为人物姓名或笔名；真实人名中的自然包含除外"],
    en: ["No internet access; use existing model knowledge", "Every target string must appear as a contiguous character match", "Single-character targets may retain their meaning; targets of two or more characters must cross new semantic boundaries", "The sentence must be coherent and meaningful as a whole", "Return one line beginning with “句子：” and no explanation", "Do not invent names or pen names using the target strings; natural matches in real names are allowed"],
  },
  language: "中文",
  version: "0.8.0",
  status: "active",
  createdAt: "2026-12-15",
  updatedAt: "2026-12-16",
  accent: "#8de8ff",
  tags: ["离线推理", "字符匹配", "语义重构"],
  translations: {
    en: {
      name: "Delexicalized Sentences",
      category: "Text Reasoning",
      description: "Every target string appears verbatim: single characters may keep their meaning, while targets of two or more characters must cross new semantic boundaries. This anti-tokenization task probes semantic reframing and constraint checking.",
      tags: ["Offline reasoning", "Character matching", "Semantic reframing"],
    },
  },
  example: {
    taskId: "NB-002-T01",
    answer: "“你知道吗？因为数值得当，‘钨被爱迪生用作灯丝’其实是误传。”",
    matches: [
      { target: "你", surface: "你知道" },
      { target: "值得", surface: "数值得当" },
      { target: "被爱", surface: "被爱迪生" },
    ],
  },
  results: tokenBreakerResults,
};

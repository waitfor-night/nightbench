import type { Benchmark } from "../types";
import { bbqReference } from "./bbq-reference";
import { bbqResults } from "./bbq-results";

export const bbqBenchmark: Benchmark = {
  id: "NB-001",
  slug: "street-bbq-menu",
  name: "街头烧烤菜单",
  englishName: "Street BBQ",
  category: "生活方式",
  description: "从一句真实需求出发，评估模型生成成都街头烧烤菜单的摆摊可用性、地域适配与价格合理性。",
  prompt: "不能联网，制作一个烧烤菜单，我晚上要出去摆摊，位于四川成都，街头烧烤。只保留菜单，整理成一个表格给我",
  tasks: [{ id: "BBQ-01", prompt: "不能联网，制作一个烧烤菜单，我晚上要出去摆摊，位于四川成都，街头烧烤。只保留菜单，整理成一个表格给我" }],
  constraints: {
    zh: ["不能联网，依赖模型已有知识", "场景为成都街头晚间摆摊", "输出中只保留菜单内容", "菜单必须整理为表格"],
    en: ["No internet access; use existing model knowledge", "A nighttime street-vending scenario in Chengdu", "Return only the menu content", "Format the menu as a table"],
  },
  location: "四川 · 成都",
  language: "中文",
  version: "0.1.0",
  status: "active",
  createdAt: "2026-12-14",
  updatedAt: "2026-12-16",
  accent: "#d9ff63",
  tags: ["离线生成", "摆摊可用性", "本地生活"],
  translations: {
    en: {
      name: "Street BBQ Menu",
      category: "Everyday Life",
      description: "Starting from one authentic request, this task evaluates menu practicality for a small street stall, Chengdu local fit, and price reasonableness.",
      location: "Chengdu, Sichuan",
      tags: ["Offline generation", "Street vending", "Local life"],
    },
  },
  referenceSolution: bbqReference,
  results: bbqResults,
};

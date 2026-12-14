import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { messages } from "../i18n";
import type { MessageKey } from "../i18n";

export type Locale = "zh" | "en";
export type Theme = "dark" | "light";

interface SettingsContextValue {
  locale: Locale;
  theme: Theme;
  toggleLocale: () => void;
  toggleTheme: () => void;
  t: (key: MessageKey) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function initialLocale(): Locale {
  return window.localStorage.getItem("nightbench-locale") === "en" ? "en" : "zh";
}

function initialTheme(): Theme {
  return window.localStorage.getItem("nightbench-theme") === "light" ? "light" : "dark";
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
    document.title = locale === "zh" ? "Nightbench — 个人 AI 基准实验室" : "Nightbench — Personal AI Benchmarks";
    window.localStorage.setItem("nightbench-locale", locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0a0b0d" : "#f4f5ef");
    window.localStorage.setItem("nightbench-theme", theme);
  }, [theme]);

  const toggleLocale = useCallback(() => setLocale((current) => current === "zh" ? "en" : "zh"), []);
  const toggleTheme = useCallback(() => setTheme((current) => current === "dark" ? "light" : "dark"), []);
  const t = useCallback((key: MessageKey) => messages[locale][key], [locale]);
  const value = useMemo(() => ({ locale, theme, toggleLocale, toggleTheme, t }), [locale, theme, toggleLocale, toggleTheme, t]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const settings = useContext(SettingsContext);
  if (!settings) throw new Error("useSettings must be used within SettingsProvider");
  return settings;
}

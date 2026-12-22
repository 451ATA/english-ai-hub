"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { dictionaries, type Dictionary } from "@/lib/i18n";
import {
  GRADES,
  LEVELS,
  type ClassProfile,
  type EngineStatus,
  type Language,
  type PracticeResult,
  type SavedMaterial,
  type StudentProgress,
} from "@/types";

export type Theme = "light" | "dark";

export interface Toast {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

interface Hub {
  /** False until saved data has been read from the browser. */
  ready: boolean;
  lang: Language;
  setLang: (lang: Language) => void;
  t: Dictionary;
  profile: ClassProfile;
  setProfile: (patch: Partial<ClassProfile>) => void;
  materials: SavedMaterial[];
  saveMaterial: (item: Omit<SavedMaterial, "id" | "createdAt">) => void;
  deleteMaterial: (id: string) => void;
  progress: StudentProgress;
  addResult: (result: Omit<PracticeResult, "at">) => void;
  addWord: (word: string) => void;
  clearData: () => void;
  engine: EngineStatus | null;
  refreshEngine: () => Promise<void>;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toasts: Toast[];
  notify: (text: string, action?: Toast["action"]) => void;
}

const HubContext = createContext<Hub | null>(null);

const KEYS = { lang: "eah_lang", profile: "eah_pref", materials: "eah_materials", progress: "eah_progress_v2", theme: "eah_theme" };
const NO_PROGRESS: StudentProgress = { results: [], words: [] };
const MAX_RESULTS = 300;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  } catch {
    // Private mode or a full disk: the page keeps working, only without saving.
  }
}

export function HubProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Language>("en");
  const [profile, setProfileState] = useState<ClassProfile>({ grade: 8, level: "B1", topic: "" });
  const [materials, setMaterials] = useState<SavedMaterial[]>([]);
  const [progress, setProgress] = useState<StudentProgress>(NO_PROGRESS);
  const [engine, setEngine] = useState<EngineStatus | null>(null);
  const [theme, setThemeState] = useState<Theme>("light");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const refreshEngine = useCallback(async () => {
    try {
      const response = await fetch("/api/health");
      if (response.ok) setEngine(await response.json());
    } catch {
      // The chip simply stays empty.
    }
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEYS.lang) === "kz") setLangState("kz");
    } catch {
      // ignore
    }
    // The script in the page head has already chosen the theme, before the first paint.
    if (document.documentElement.dataset.theme === "dark") setThemeState("dark");
    const saved = load<Partial<ClassProfile>>(KEYS.profile, {});
    setProfileState((prev) => ({
      grade: GRADES.includes(saved.grade!) ? saved.grade! : prev.grade,
      level: LEVELS.includes(saved.level!) ? saved.level! : prev.level,
      topic: typeof saved.topic === "string" ? saved.topic : prev.topic,
    }));
    // The first version of the site put its own examples here under "seed-" ids.
    const list = load<SavedMaterial[]>(KEYS.materials, []);
    setMaterials(Array.isArray(list) ? list.filter((m) => m?.id && !m.id.startsWith("seed-")) : []);
    const saveProgress = load<StudentProgress>(KEYS.progress, NO_PROGRESS);
    setProgress(Array.isArray(saveProgress?.results) && Array.isArray(saveProgress?.words) ? saveProgress : NO_PROGRESS);
    setReady(true);
    refreshEngine();
  }, [refreshEngine]);

  // The model may still be on its way: keep asking until it is ready.
  const missing = Boolean(engine?.local.supported) && engine?.local.state === "missing";
  const downloading = engine?.local.state === "downloading";
  const starting = engine?.kind === "local" && engine.local.state !== "loaded";
  useEffect(() => {
    if (!missing && !downloading && !starting) return;
    const timer = setInterval(refreshEngine, missing ? 15_000 : downloading ? 4000 : 1500);
    return () => clearInterval(timer);
  }, [missing, downloading, starting, refreshEngine]);

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : "en";
  }, [lang]);
  useEffect(() => {
    if (ready) store(KEYS.profile, profile);
  }, [ready, profile]);
  useEffect(() => {
    if (ready) store(KEYS.materials, materials);
  }, [ready, materials]);
  useEffect(() => {
    if (ready) store(KEYS.progress, progress);
  }, [ready, progress]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    store(KEYS.lang, next);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    store(KEYS.theme, next);
  }, []);

  const setProfile = useCallback((patch: Partial<ClassProfile>) => setProfileState((prev) => ({ ...prev, ...patch })), []);

  const notify = useCallback((text: string, action?: Toast["action"]) => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, action }]);
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), action ? 7000 : 3500);
  }, []);

  const saveMaterial = useCallback((item: Omit<SavedMaterial, "id" | "createdAt">) => {
    setMaterials((prev) => [{ ...item, id: `mat-${Date.now()}`, createdAt: new Date().toISOString() }, ...prev]);
  }, []);

  const deleteMaterial = useCallback(
    (id: string) => {
      const index = materials.findIndex((m) => m.id === id);
      if (index < 0) return;
      const removed = materials[index];
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      const { library, common } = dictionaries[lang];
      notify(`${library.deleted}: ${removed.title}`, {
        label: common.undo,
        run: () => setMaterials((prev) => (prev.some((m) => m.id === id) ? prev : prev.toSpliced(index, 0, removed))),
      });
    },
    [lang, materials, notify]
  );

  const addResult = useCallback((result: Omit<PracticeResult, "at">) => {
    setProgress((prev) => ({ ...prev, results: [...prev.results, { ...result, at: new Date().toISOString() }].slice(-MAX_RESULTS) }));
  }, []);

  const addWord = useCallback((word: string) => {
    setProgress((prev) => (prev.words.includes(word) ? prev : { ...prev, words: [...prev.words, word] }));
  }, []);

  const clearData = useCallback(() => {
    setMaterials([]);
    setProgress(NO_PROGRESS);
  }, []);

  const value = useMemo<Hub>(
    () => ({
      ready,
      lang,
      setLang,
      t: dictionaries[lang],
      profile,
      setProfile,
      materials,
      saveMaterial,
      deleteMaterial,
      progress,
      addResult,
      addWord,
      clearData,
      engine,
      refreshEngine,
      theme,
      setTheme,
      toasts,
      notify,
    }),
    [ready, lang, setLang, profile, setProfile, materials, saveMaterial, deleteMaterial, progress, addResult, addWord, clearData, engine, refreshEngine, theme, setTheme, toasts, notify]
  );

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}

export function useHub() {
  const hub = useContext(HubContext);
  if (!hub) throw new Error("useHub must be used inside HubProvider");
  return hub;
}

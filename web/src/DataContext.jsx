/* ============================================================
   LocalTrack — 数据上下文
   启动时从后端 bootstrap 拉取全部数据；所有变更经 REST 持久化，
   同时把 projects/tags/identities/goals 注入 LT 单例供各页计算。
   ============================================================ */
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "./api.js";
import { setLTData } from "./lt.js";

const Ctx = createContext(null);
export const useData = () => useContext(Ctx);

export function DataProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState(null);
  const [entries, setEntries] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const [goals, setGoals] = useState([]);
  const [identities, setIdentities] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [settings, setSettings] = useState({});
  const [week, setWeek] = useState(null);

  const applyBootstrap = useCallback((d) => {
    setLTData({ projects: d.projects, tags: d.tags, identities: d.identities, goals: d.goals, week: d.week });
    setProjects(d.projects); setTags(d.tags); setGoals(d.goals);
    setIdentities(d.identities); setAccounts(d.accounts);
    setEntries(d.entries); setSettings(d.settings); setWeek(d.week);
    setUser(d.user || null);
  }, []);

  // 启动：尝试用既有会话拉取数据；401 -> 未登录（展示登录界面）
  const boot = useCallback(async () => {
    try {
      const d = await api.bootstrap();
      applyBootstrap(d);
      setReady(true); setError(null);
    } catch (e) {
      if (e.status === 401) { setUser(null); setReady(false); }
      else setError(e.message || String(e));
    } finally {
      setAuthChecked(true);
    }
  }, [applyBootstrap]);

  useEffect(() => { boot(); }, [boot]);

  const login = useCallback(async (creds) => {
    await api.login(creds);
    applyBootstrap(await api.bootstrap());
    setReady(true); setError(null);
  }, [applyBootstrap]);

  const register = useCallback(async (creds) => {
    await api.register(creds);
    applyBootstrap(await api.bootstrap());
    setReady(true); setError(null);
  }, [applyBootstrap]);

  const logout = useCallback(async () => {
    try { await api.logout(); } catch { /* ignore */ }
    setUser(null); setReady(false);
    setEntries([]); setProjects([]); setTags([]); setGoals([]); setIdentities([]); setAccounts([]); setSettings({});
  }, []);

  // 保持 LT 单例与项目/标签/身份/目标同步
  useEffect(() => { setLTData({ projects }); }, [projects]);
  useEffect(() => { setLTData({ tags }); }, [tags]);
  useEffect(() => { setLTData({ identities }); }, [identities]);
  useEffect(() => { setLTData({ goals }); }, [goals]);

  // ---- entries ----
  const createEntry = useCallback(async (entry) => {
    const saved = await api.createEntry(entry);
    setEntries((es) => [...es, saved]);
    return saved;
  }, []);
  const updateEntry = useCallback(async (id, patch) => {
    setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e))); // 乐观更新
    const saved = await api.updateEntry(id, patch);
    setEntries((es) => es.map((e) => (e.id === id ? saved : e)));
    return saved;
  }, []);
  const deleteEntry = useCallback(async (id) => {
    setEntries((es) => es.filter((e) => e.id !== id));
    await api.deleteEntry(id);
  }, []);

  // ---- projects / tags ----
  const createProject = useCallback(async (p) => { const s = await api.createProject(p); setProjects((a) => [...a, s]); return s; }, []);
  const updateProject = useCallback(async (id, patch) => {
    setProjects((a) => a.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    const s = await api.updateProject(id, patch); setProjects((a) => a.map((p) => (p.id === id ? s : p))); return s;
  }, []);
  const deleteProject = useCallback(async (id) => { setProjects((a) => a.filter((p) => p.id !== id)); await api.deleteProject(id); }, []);

  const createTag = useCallback(async (t) => { const s = await api.createTag(t); setTags((a) => [...a, s]); return s; }, []);
  const updateTag = useCallback(async (id, patch) => {
    setTags((a) => a.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    const s = await api.updateTag(id, patch); setTags((a) => a.map((t) => (t.id === id ? s : t))); return s;
  }, []);
  const deleteTag = useCallback(async (id) => { setTags((a) => a.filter((t) => t.id !== id)); await api.deleteTag(id); }, []);

  // ---- goals / identities ----
  const createGoal = useCallback(async (g) => { const s = await api.createGoal(g); setGoals((a) => [...a, s]); return s; }, []);
  const updateGoal = useCallback(async (id, patch) => {
    setGoals((a) => a.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    const s = await api.updateGoal(id, patch); setGoals((a) => a.map((g) => (g.id === id ? s : g))); return s;
  }, []);
  const deleteGoal = useCallback(async (id) => { setGoals((a) => a.filter((g) => g.id !== id)); await api.deleteGoal(id); }, []);

  const updateIdentity = useCallback(async (id, patch) => {
    setIdentities((a) => a.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    const s = await api.updateIdentity(id, patch); setIdentities((a) => a.map((i) => (i.id === id ? s : i))); return s;
  }, []);

  const updateAccount = useCallback(async (id, patch) => {
    setAccounts((a) => a.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    const s = await api.updateAccount(id, patch); setAccounts((a) => a.map((x) => (x.id === id ? s : x))); return s;
  }, []);

  const saveSettings = useCallback(async (patch) => {
    const merged = await api.putSettings(patch);
    setSettings(merged);
    if (merged.workStart != null || merged.workEnd != null) {
      setLTData({ week: { dayStartMin: merged.workStart, dayEndMin: merged.workEnd } });
    }
    return merged;
  }, []);

  // ---- 同步后刷新 entries / 完整重载 ----
  const reloadEntries = useCallback(async () => {
    const d = await api.bootstrap();
    setEntries(d.entries); setAccounts(d.accounts);
  }, []);
  const reset = useCallback(async () => { const d = await api.reset(); applyBootstrap(d); }, [applyBootstrap]);
  const createSample = useCallback(async () => { const d = await api.sample(); applyBootstrap(d); }, [applyBootstrap]);
  const reload = useCallback(async () => { await boot(); }, [boot]);

  const value = {
    ready, error, authChecked, user, login, register, logout,
    entries, projects, tags, goals, identities, accounts, settings, week,
    createEntry, updateEntry, deleteEntry,
    createProject, updateProject, deleteProject,
    createTag, updateTag, deleteTag,
    createGoal, updateGoal, deleteGoal,
    updateIdentity, updateAccount, saveSettings,
    reset, createSample, reload, reloadEntries,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export default DataProvider;

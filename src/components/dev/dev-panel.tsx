"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

type Issue = { id: string; message?: string; page?: string; status?: string; createdAt?: string; userAgent?: string };
type Metric = { label: string; used: number; limit: number | null; unit: "count" | "bytes" | "credits" | "percent" };
type DayCount = { date: string; count: number };

type State = {
  firebase: { configured: boolean; users: number | null; error: string | null };
  cloudinary: { configured: boolean; plan: string | null; metrics: Metric[]; error: string | null };
  issues: { count: number | null };
};

const fmtBytes = (bytes: number) => {
  if (!Number.isFinite(bytes)) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v >= 10 || i === 0 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`;
};

const fmtNum = (n: number) => {
  if (!Number.isFinite(n)) return "—";
  return Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
};

const fmtMetric = (m: Metric, value: number | null) => {
  if (value === null) return "—";
  if (m.unit === "bytes") return fmtBytes(value);
  if (m.unit === "percent") return `${fmtNum(value)}%`;
  if (m.unit === "credits") return fmtNum(value);
  return fmtNum(value);
};

const pctFor = (m: Metric) => {
  if (m.unit === "percent") return Math.max(0, Math.min(100, m.used));
  if (m.limit && m.limit > 0) return Math.max(0, Math.min(100, (m.used / m.limit) * 100));
  return null;
};

const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

function UsageBar({ metric }: { metric: Metric }) {
  const pct = pctFor(metric);
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[12px] text-white/75">{metric.label}</p>
        <p className="text-[12px] font-medium tabular text-white">
          {fmtMetric(metric, metric.used)}
          {metric.limit !== null && metric.unit !== "percent" ? <span className="text-white/45"> / {fmtMetric(metric, metric.limit)}</span> : null}
        </p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-white/80"
          style={{ width: `${pct ?? (metric.limit === null ? 100 : 0)}%`, opacity: pct === null && metric.limit === null ? 0.25 : 1 }}
        />
      </div>
      <div className="mt-1 flex justify-between gap-3 text-[10px] text-white/45">
        <span>{pct !== null ? `${pct.toFixed(1)}% used` : metric.limit === null ? "No limit reported" : "—"}</span>
        <span>{metric.limit !== null && metric.unit !== "percent" ? `${fmtMetric(metric, Math.max(0, metric.limit - metric.used))} left` : ""}</span>
      </div>
    </div>
  );
}

function TimeUnit({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative overflow-hidden rounded-md border border-white/15 bg-white/[0.06] px-3 py-3 sm:px-5 sm:py-4">
        <div
          key={value}
          className="text-[40px] font-semibold leading-none tabular tracking-[-0.04em] text-white sm:text-[64px]"
          style={{ animation: "devCounterPop 320ms ease-out" }}
        >
          {value}
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/10" />
      </div>
      <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/50 sm:text-[11px]">{label}</span>
    </div>
  );
}

export function DevPanel() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [visits, setVisits] = useState<number | null>(null);
  const [visitsToday, setVisitsToday] = useState<number | null>(null);
  const [visitsLast7Days, setVisitsLast7Days] = useState<DayCount[]>([]);
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [lockdownEnabled, setLockdownEnabled] = useState(false);
  const [lockdownUntil, setLockdownUntil] = useState("");
  const [lockdownMessage, setLockdownMessage] = useState("Service will start soon.");
  const [lockdownMinutes, setLockdownMinutes] = useState("30");
  const [report, setReport] = useState("");
  const [reportStatus, setReportStatus] = useState("");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [state, setState] = useState<State | null>(null);
  const [clientErrors, setClientErrors] = useState<string[]>([]);
  const [now, setNow] = useState(() => Date.now());

  const refreshPublic = async () => {
    const res = await fetch("/api/dev/metrics", { cache: "no-store" });
    const data = await res.json().catch(() => null);
    if (data?.ok) {
      setVisits(typeof data.visits === "number" ? data.visits : 0);
      setVisitsToday(typeof data.visitsToday === "number" ? data.visitsToday : 0);
      setVisitsLast7Days(Array.isArray(data.visitsLast7Days) ? (data.visitsLast7Days as DayCount[]) : []);
      setMaintenanceEnabled(Boolean(data.maintenanceEnabled));
      setMaintenanceMessage(String(data.maintenanceMessage ?? ""));
      setLockdownEnabled(Boolean(data.lockdownEnabled));
      setLockdownUntil(typeof data.lockdownUntil === "string" ? data.lockdownUntil : "");
      setLockdownMessage(typeof data.lockdownMessage === "string" ? data.lockdownMessage : "Service will start soon.");
    }
  };

  const refreshAuth = async () => {
    const res = await fetch("/api/dev/status", { cache: "no-store" });
    const data = await res.json().catch(() => null);
    setAuthed(Boolean(data?.authed));
    return Boolean(data?.authed);
  };

  const refreshDevData = async () => {
    const [issuesRes, stateRes] = await Promise.all([
      fetch("/api/dev/issues", { cache: "no-store" }),
      fetch("/api/dev/state", { cache: "no-store" }),
    ]);
    const issuesData = await issuesRes.json().catch(() => null);
    const stateData = await stateRes.json().catch(() => null);
    if (issuesData?.ok) setIssues((issuesData.issues as Issue[]) ?? []);
    if (stateData?.ok) setState(stateData as State);
  };

  useEffect(() => {
    const init = async () => {
      await refreshPublic();
      const ok = await refreshAuth();
      if (ok) await refreshDevData();

      try {
        const key = "stepmark_visit_counted";
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          const res = await fetch("/api/dev/metrics", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "visit" }) });
          const data = await res.json().catch(() => null);
          if (typeof data?.visits === "number") setVisits(data.visits);
          if (typeof data?.visitsToday === "number") setVisitsToday(data.visitsToday);
          if (Array.isArray(data?.visitsLast7Days)) setVisitsLast7Days(data.visitsLast7Days as DayCount[]);
        }
      } catch {}
    };
    void init();
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!lockdownEnabled) return;
    const t = window.setInterval(() => { void refreshPublic(); }, 15000);
    return () => window.clearInterval(t);
  }, [lockdownEnabled]);

  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      setOpen(true);
      setReportStatus("");
    };
    const onOpen = () => {
      setOpen(true);
      setReportStatus("");
    };
    const onError = (event: ErrorEvent) => {
      const msg = `Error: ${event.message} (${event.filename}:${event.lineno})`;
      setClientErrors((prev) => [msg, ...prev].slice(0, 20));
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const msg = `Promise rejection: ${String(event.reason)}`;
      setClientErrors((prev) => [msg, ...prev].slice(0, 20));
    };
    window.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("stepmark:open-dev-panel", onOpen as EventListener);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("stepmark:open-dev-panel", onOpen as EventListener);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  const remainingMs = useMemo(() => {
    if (!lockdownEnabled || !lockdownUntil) return 0;
    const end = new Date(lockdownUntil).getTime();
    if (Number.isNaN(end)) return 0;
    return Math.max(0, end - now);
  }, [lockdownEnabled, lockdownUntil, now]);

  const lockdownActive = lockdownEnabled && remainingMs > 0;
  const hours = Math.floor(remainingMs / 3600000);
  const minutes = Math.floor((remainingMs % 3600000) / 60000);
  const seconds = Math.floor((remainingMs % 60000) / 1000);

  const login = async () => {
    setLoginError("");
    const res = await fetch("/api/dev/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setLoginError(data?.error ?? "Login failed.");
      return;
    }
    setPassword("");
    setAuthed(true);
    await refreshDevData();
  };

  const logout = async () => {
    await fetch("/api/dev/login", { method: "DELETE" });
    setAuthed(false);
    setState(null);
    setIssues([]);
  };

  const saveMaintenance = async () => {
    const res = await fetch("/api/dev/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ maintenanceEnabled, maintenanceMessage }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      setReportStatus(data?.error ?? "Could not save maintenance settings.");
      return;
    }
    setReportStatus("Maintenance settings saved.");
    void refreshPublic();
  };

  const startLockdown = async () => {
    const mins = Math.max(1, Number(lockdownMinutes || 1));
    const until = new Date(Date.now() + mins * 60 * 1000).toISOString();
    const res = await fetch("/api/dev/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lockdownEnabled: true, lockdownUntil: until, lockdownMessage }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) { setReportStatus(data?.error ?? "Could not start countdown."); return; }
    setReportStatus("Countdown started. Site is locked for users.");
    void refreshPublic();
  };

  const stopLockdown = async () => {
    const res = await fetch("/api/dev/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lockdownEnabled: false, lockdownUntil: "" }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) { setReportStatus(data?.error ?? "Could not stop countdown."); return; }
    setReportStatus("Countdown stopped. Site unlocked.");
    void refreshPublic();
  };

  const submitIssue = async () => {
    setReportStatus("");
    const message = report.trim();
    if (message.length < 5) { setReportStatus("Please describe the issue (at least 5 characters)."); return; }
    const res = await fetch("/api/dev/issues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, page: window.location.href, userAgent: navigator.userAgent }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) { setReportStatus(data?.error ?? "Could not submit issue."); return; }
    setReport("");
    setReportStatus("Issue reported. Thank you.");
    if (authed) void refreshDevData();
  };

  const markIssue = async (id: string, status: string) => {
    await fetch("/api/dev/issues", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    void refreshDevData();
  };

  return (
    <>
      <style>{`
        @keyframes devCounterPop {
          0% { transform: translateY(18%) scale(0.96); opacity: 0.2; filter: blur(2px); }
          60% { transform: translateY(-2%) scale(1.01); opacity: 1; filter: blur(0); }
          100% { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); }
        }
      `}</style>

      {maintenanceEnabled && !lockdownActive && (
        <div className="fixed inset-x-0 top-0 z-[300] border-b border-white/15 bg-black px-4 py-2 text-center text-[13px] text-white">
          <span className="font-semibold">Maintenance: </span>
          <span>{maintenanceMessage || "We’re doing a quick update. Please check back soon."}</span>
        </div>
      )}

      {lockdownActive && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black px-6 text-white">
          <div className="w-full max-w-3xl text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.24em] text-white/55">StepMark</p>
            <h1 className="mt-4 text-[34px] font-semibold tracking-[-0.03em] text-white sm:text-[56px]">Service starts soon</h1>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-7 text-white/70 sm:text-[18px]">
              {lockdownMessage || "We’re getting things ready. Please check back when the timer ends."}
            </p>

            <div className="mt-10 flex items-center justify-center gap-3 sm:gap-5">
              <TimeUnit value={pad2(hours)} label="Hours" />
              <div className="pb-6 text-[28px] font-light text-white/35 sm:text-[44px]">:</div>
              <TimeUnit value={pad2(minutes)} label="Minutes" />
              <div className="pb-6 text-[28px] font-light text-white/35 sm:text-[44px]">:</div>
              <TimeUnit value={pad2(seconds)} label="Seconds" />
            </div>

            <p className="mt-8 text-[12px] text-white/40">Please wait. Access will open automatically.</p>
          </div>

          <button
            type="button"
            onClick={() => { setOpen(true); setReportStatus(""); }}
            className="absolute bottom-4 right-4 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-[12px] text-white/80 hover:bg-white/10"
            aria-label="Developer access"
            title="Developer access"
          >
            Dev
          </button>
        </div>
      )}

      {authed && visits !== null && !lockdownActive && (
        <div className="fixed bottom-4 left-4 z-[260] rounded-md border border-white/15 bg-black px-3 py-2 text-[12px] text-white shadow-2">
          <span className="text-white/60">Visits:</span> <span className="font-semibold tabular">{visits}</span>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[450] flex items-center justify-center p-4">
          <button type="button" aria-label="Close panel" className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div
            data-theme="dark"
            className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-md border border-white/15 bg-black p-5 text-white shadow-3"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">Developer</p>
                <h2 className="mt-1 text-[20px] font-semibold text-white">Site panel</h2>
                <p className="mt-1 text-[12px] text-white/60">Right-click anywhere or use footer Developer link.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="text-right">
                  <p className="text-[18px] font-semibold tabular leading-none text-white">
                    {new Date(now).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </p>
                  <p className="mt-1 text-[11px] text-white/50">
                    {new Date(now).toLocaleDateString([], { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
                  </p>
                </div>
                <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-white/15 px-3 py-1.5 text-[12px] text-white hover:bg-white/10">Close</button>
              </div>
            </div>

            <div className="mt-4 space-y-5">
              <section>
                <h3 className="text-[14px] font-semibold text-white">Report an issue</h3>
                <p className="mt-1 text-[12px] text-white/55">Page: <span className="break-all">{pathname}</span></p>
                <div className="mt-3">
                  <Textarea label="What went wrong?" rows={3} value={report} onChange={(e) => setReport(e.target.value)} placeholder="Describe the issue..." />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Button size="sm" onClick={() => void submitIssue()}>Send issue</Button>
                  {reportStatus && <p className="text-[12px] text-white/70">{reportStatus}</p>}
                </div>
                {clientErrors.length > 0 && (
                  <div className="mt-3 rounded-md border border-white/10 bg-white/5 p-3">
                    <p className="text-[12px] font-medium text-white">Detected client errors</p>
                    <ul className="mt-2 space-y-1 text-[11px] text-white/65">
                      {clientErrors.slice(0, 5).map((err, i) => <li key={i} className="break-all">{err}</li>)}
                    </ul>
                  </div>
                )}
              </section>

              {!authed ? (
                <section className="border-t border-white/10 pt-4">
                  <h3 className="text-[14px] font-semibold text-white">Developer login</h3>
                  <p className="mt-1 text-[12px] text-white/55">Login to control countdown lock, maintenance, visits, and usage stats.</p>
                  <div className="mt-3 grid gap-3">
                    <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => void login()}>Login</Button>
                      {loginError && <p className="text-[12px] text-[#ff8a8a]">{loginError}</p>}
                    </div>
                  </div>
                </section>
              ) : (
                <>
                  <section className="border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[14px] font-semibold text-white">Countdown lock (full site)</h3>
                      <Button size="sm" variant="secondary" onClick={() => void logout()}>Logout</Button>
                    </div>
                    <p className="mt-1 text-[12px] text-white/55">When active, everyone sees the countdown screen (including admin) until time ends or you stop it.</p>
                    <div className="mt-3 grid gap-3">
                      <Textarea label="Countdown message" rows={2} value={lockdownMessage} onChange={(e) => setLockdownMessage(e.target.value)} />
                      <div className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-end">
                        <Input label="Minutes" type="number" min={1} value={lockdownMinutes} onChange={(e) => setLockdownMinutes(e.target.value)} />
                        <div className="flex flex-wrap items-center gap-2">
                          <Button size="sm" onClick={() => void startLockdown()}>Start countdown</Button>
                          <Button size="sm" variant="secondary" onClick={() => void stopLockdown()}>Stop / unlock</Button>
                        </div>
                      </div>
                      <p className="text-[12px] text-white/55">
                        Status: <span className="text-white">{lockdownActive ? `Locked (${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)} left)` : "Unlocked"}</span>
                      </p>
                    </div>
                  </section>

                  <section className="border-t border-white/10 pt-4">
                    <h3 className="text-[14px] font-semibold text-white">Maintenance message</h3>
                    <div className="mt-3 grid gap-3">
                      <label className="flex items-center gap-2 text-[13px] text-white">
                        <input type="checkbox" checked={maintenanceEnabled} onChange={(e) => setMaintenanceEnabled(e.target.checked)} />
                        Show maintenance message on website
                      </label>
                      <Textarea label="Maintenance message" rows={2} value={maintenanceMessage} onChange={(e) => setMaintenanceMessage(e.target.value)} />
                      <div className="flex items-center gap-2">
                        <Button size="sm" onClick={() => void saveMaintenance()}>Save maintenance</Button>
                        <Button size="sm" variant="secondary" onClick={() => void refreshPublic()}>Refresh</Button>
                      </div>
                    </div>
                  </section>

                  <section className="border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[14px] font-semibold text-white">Usage status</h3>
                      <Button size="sm" variant="secondary" onClick={() => void refreshDevData()}>Refresh</Button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[11px] uppercase tracking-[0.08em] text-white/50">Website visits (total)</p>
                        <p className="mt-2 text-[24px] font-semibold tabular text-white">{visits ?? "—"}</p>
                        <p className="mt-2 text-[10px] text-white/45">Today: <span className="text-white/75">{visitsToday ?? "—"}</span></p>
                      </div>
                      <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[11px] uppercase tracking-[0.08em] text-white/50">Firebase users</p>
                        <p className="mt-2 text-[24px] font-semibold tabular text-white">{state?.firebase.users ?? "—"}</p>
                        <p className="mt-2 text-[10px] text-white/45">{state?.firebase.error ?? "Auth users count"}</p>
                      </div>
                      <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                        <p className="text-[11px] uppercase tracking-[0.08em] text-white/50">Reported issues</p>
                        <p className="mt-2 text-[24px] font-semibold tabular text-white">{state?.issues.count ?? issues.length}</p>
                        <p className="mt-2 text-[10px] text-white/45">Total reports</p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-md border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[12px] text-white/75">Visits (last 7 days)</p>
                        <p className="text-[11px] text-white/45">Today + previous 6 days</p>
                      </div>
                      <div className="mt-3 flex h-28 items-end gap-2">
                        {(visitsLast7Days.length ? visitsLast7Days : Array.from({ length: 7 }, (_, i) => ({ date: `d${i}`, count: 0 }))).map((d) => {
                          const max = Math.max(1, ...visitsLast7Days.map((x) => x.count || 0));
                          const h = Math.max(6, Math.round((Number(d.count || 0) / max) * 100));
                          const label = d.date.length >= 10 ? d.date.slice(5) : d.date;
                          return (
                            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                              <div className="flex h-20 w-full items-end rounded-sm bg-white/5 px-1">
                                <div className="w-full rounded-sm bg-white/80" style={{ height: `${h}%` }} title={`${d.date}: ${d.count}`} />
                              </div>
                              <span className="text-[9px] text-white/45">{label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  <section className="border-t border-white/10 pt-4">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="text-[14px] font-semibold text-white">Cloudinary usage</h3>
                        <p className="mt-1 text-[12px] text-white/55">
                          {state?.cloudinary.plan ? `Plan: ${state.cloudinary.plan}` : "Actual usage and limits"}
                        </p>
                      </div>
                    </div>
                    {state?.cloudinary.error && <p className="mt-2 text-[12px] text-[#ffb3b3]">{state.cloudinary.error}</p>}
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {(state?.cloudinary.metrics ?? []).map((m) => <UsageBar key={m.label} metric={m} />)}
                    </div>
                    {state && !state.cloudinary.error && (state.cloudinary.metrics?.length ?? 0) === 0 && (
                      <p className="mt-2 text-[12px] text-white/55">No Cloudinary usage metrics returned.</p>
                    )}
                  </section>

                  <section className="border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-[14px] font-semibold text-white">Reported issues</h3>
                      <Button size="sm" variant="secondary" onClick={() => void refreshDevData()}>Refresh</Button>
                    </div>
                    <div className="mt-3 space-y-3">
                      {issues.length === 0 ? <p className="text-[12px] text-white/60">No issues reported.</p> : issues.map((issue) => (
                        <div key={issue.id} className="rounded-md border border-white/10 bg-white/5 p-3">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[13px] text-white">{issue.message}</p>
                            <span className="shrink-0 rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-white/65">{issue.status ?? "open"}</span>
                          </div>
                          <p className="mt-1 break-all text-[11px] text-white/50">{issue.page}</p>
                          <p className="mt-1 text-[11px] text-white/50">{issue.createdAt ? new Date(issue.createdAt).toLocaleString() : ""}</p>
                          <div className="mt-2 flex gap-2">
                            {issue.status !== "resolved" ? (
                              <button type="button" className="text-[11px] text-white underline" onClick={() => void markIssue(issue.id, "resolved")}>Mark resolved</button>
                            ) : (
                              <button type="button" className="text-[11px] text-white underline" onClick={() => void markIssue(issue.id, "open")}>Reopen</button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

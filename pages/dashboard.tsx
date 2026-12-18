import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { LogOut, Package, RefreshCw } from "lucide-react";
import SEO from "../components/SEO";
import Layout from "../components/Layout";
import SignOutDialog from "../components/SignOutDialog";
import StarMark from "../components/experience/StarMark";
import dynamic from "next/dynamic";
import type { ConvexUsageData, TimePeriod } from "../components/UsageCard";
import { downloads } from "../lib/downloads";
import { supabase, type Session } from "../lib/supabaseClient";
import styles from "../styles/surface.module.css";

const UsageCard = dynamic(() => import("../components/UsageCard"), {
  loading: ({ error, retry }) => error
    ? <button onClick={retry} className={styles.textLink}>Retry loading chart</button>
    : <p role="status" className={styles.empty}>Loading token usage…</p>,
});

const periods: { id: TimePeriod; label: string }[] = [
  { id: "7days", label: "7 days" },
  { id: "30days", label: "30 days" },
  { id: "90days", label: "90 days" },
  { id: "all", label: "All loaded" },
];

const allowances = {
  free: { name: "Core", allowance: "50,000 tokens per day" },
  pro: { name: "Pro", allowance: "5 million tokens per month" },
  elite: { name: "Elite", allowance: "50 million tokens per month" },
};
type Plan = keyof typeof allowances;
type Resource<T> = { kind: "loading" } | { kind: "ready"; data: T } | { kind: "error" };
type Usage = Resource<ConvexUsageData> | { kind: "signInRequired" };

export default function Dashboard() {
  const router = useRouter();
  const signOutDialog = useRef<HTMLDialogElement>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [plan, setPlan] = useState<Resource<Plan>>({ kind: "loading" });
  const [usage, setUsage] = useState<Usage>({ kind: "loading" });
  const [period, setPeriod] = useState<TimePeriod>("30days");
  const [request, setRequest] = useState(0);
  const token = session?.access_token;

  useEffect(() => {
    let previousToken: string | undefined;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, current) => {
      const nextToken = current?.access_token;
      if (previousToken !== nextToken) {
        previousToken = nextToken;
        setPlan({ kind: "loading" });
        setUsage({ kind: "loading" });
      }
      setSession(current);
      if (!current) void router.replace("/auth/login");
    });
    return () => subscription.unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    const options = { signal: controller.signal, headers: { Authorization: `Bearer ${token}` } };
    void fetch("/api/profile", options).then(async (response) => {
      if (!response.ok) throw new Error("Profile unavailable");
      const profile: unknown = await response.json();
      if (typeof profile !== "object" || profile === null || !("plan_type" in profile)) {
        throw new Error("Invalid profile");
      }
      const value = profile.plan_type ?? "free";
      if (value !== "free" && value !== "pro" && value !== "elite") throw new Error("Unknown plan");
      if (!controller.signal.aborted) setPlan({ kind: "ready", data: value });
    }).catch(() => {
      if (!controller.signal.aborted) setPlan({ kind: "error" });
    });
    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    void fetch("/api/convex-usage?limit=90", {
      signal: controller.signal,
      headers: { Authorization: `Bearer ${token}` },
    }).then(async (response) => {
      if (response.status === 401) {
        if (!controller.signal.aborted) setUsage({ kind: "signInRequired" });
        return;
      }
      if (!response.ok) throw new Error("Usage unavailable");
      const data: ConvexUsageData = await response.json();
      if (!controller.signal.aborted) setUsage({ kind: "ready", data });
    }).catch(() => {
      if (!controller.signal.aborted) setUsage({ kind: "error" });
    });
    return () => controller.abort();
  }, [request, token]);

  function refreshUsage() {
    setUsage({ kind: "loading" });
    setRequest((value) => value + 1);
  }

  const user = session?.user;
  const name = user?.user_metadata?.name || user?.email?.split("@")[0];

  return (
    <Layout surface>
      <SEO title="Dashboard | Aetheria AI" description="View Aetheria usage, your plan, and client downloads." noIndex />
      <div className={`${styles.page} ${styles.dashboard}`}>
        <header className={styles.dashboardHeader}>
          <div className={styles.intro}>
            <p className={styles.surfaceLabel}><StarMark /> Aetheria account</p>
            <h1>Dashboard</h1>
            {name && <p>Welcome back, {name}.</p>}
          </div>
          {user && <button type="button" className={styles.textLink} aria-haspopup="dialog" onClick={(event) => {
            event.currentTarget.focus();
            signOutDialog.current?.showModal();
          }}>Sign out <LogOut size={17} aria-hidden="true" /></button>}
        </header>
        <SignOutDialog dialogRef={signOutDialog} />
        {!session ? (
          <div className={styles.panel}>
            <p role="status">Checking your session…</p>
          </div>
        ) : (
          <div className={styles.accountGrid}>
            <section className={styles.panel} aria-labelledby="usage-heading">
              <div className={styles.panelHeader}>
                <h2 id="usage-heading">Token usage</h2>
                <div className={styles.filters} role="group" aria-label="Usage period">
                  {periods.map(({ id, label }) => (
                    <button type="button" key={id} aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>
                  ))}
                  <button type="button" onClick={refreshUsage} disabled={usage.kind === "loading" || usage.kind === "signInRequired"} aria-label="Refresh token usage">
                    <RefreshCw size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
              {usage.kind === "ready" && <UsageCard usageData={usage.data} timePeriod={period} />}
              {usage.kind === "loading" && <p role="status" className={styles.empty}>Loading token usage…</p>}
              {usage.kind === "signInRequired" && (
                <div><p role="alert" className={styles.error}>Log in again to view your token usage.</p><Link href="/auth/login" className={styles.textLink} data-glass-control>Log in</Link></div>
              )}
              {usage.kind === "error" && (
                <div><p role="alert" className={styles.error}>Token usage is temporarily unavailable.</p><button type="button" className={styles.textLink} onClick={refreshUsage}>Try again</button></div>
              )}
            </section>
            <div className={styles.accountRail}>
              <section className={`${styles.panel} ${styles.planPanel}`} aria-labelledby="plan-heading">
                <h2 id="plan-heading">Current plan</h2>
                {plan.kind === "ready" ? <p><strong>{allowances[plan.data].name}</strong><br />{allowances[plan.data].allowance}</p> :
                  <p role="status">{plan.kind === "loading" ? "Loading plan…" : "Plan information is unavailable."}</p>}
                <Link href="/pricing" className={styles.textLink} data-glass-control>Compare plans</Link>
              </section>
              <section className={styles.panel} aria-labelledby="account-heading">
                <h2 id="account-heading">Account</h2>
                <dl>
                  <div><dt>Name</dt><dd>{user?.user_metadata?.name || "Not set"}</dd></div>
                  <div><dt>Email</dt><dd>{user?.email || "Not set"}</dd></div>
                </dl>
              </section>
              <section className={styles.panel} aria-labelledby="client-heading">
                <h2 id="client-heading">Install Aetheria</h2>
                <div className={styles.clientLinks}>
                  {downloads.map((platform) => <a href={platform.href} key={platform.id} data-glass-control>{platform.name} <Package size={15} aria-hidden="true" /></a>)}
                </div>
                <Link href="/download" className={styles.textLink} data-glass-control>Installation details</Link>
              </section>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowUpRight, Check, Layers, Mail } from "lucide-react";
import SEO from "../components/SEO";
import Layout from "../components/Layout";
import { supabase, type Session } from "../lib/supabaseClient";
import { allowance, plans, type BillingStatus, type PaidPlan, type Plan } from "../lib/plans";
import { checkout, getBilling } from "../lib/checkout";
import styles from "../styles/surface.module.css";

type Progress = {
  plan: PaidPlan;
  phase: "opening" | "verifying" | "pending" | "done";
  message: string;
};

export default function Pricing() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>();
  const [account, setAccount] = useState<BillingStatus>();
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<Progress>();
  const [refresh, setRefresh] = useState(0);
  const busy = progress && progress.phase !== "done";

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, next) => {
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setProgress(undefined);
  }, [session?.user.id]);

  useEffect(() => {
    let cancelled = false;
    setError("");
    setAccount(undefined);
    if (session) {
      getBilling(session.access_token, refresh > 0).then(result => {
        if (cancelled) return;
        setAccount(result);
        setProgress(previous => previous?.phase === "pending" && result.current === previous.plan
          ? { ...previous, phase: "done", message: "Your plan is active." } : previous);
      }).catch(reason => {
        if (!cancelled) setError(reason.message);
      });
    }
    return () => { cancelled = true; };
  }, [session?.access_token, refresh]);

  async function subscribe(plan: PaidPlan) {
    if (busy || !session || !account?.canSubscribe) return;
    setProgress({ plan, phase: "opening", message: "Opening Razorpay…" });
    try {
      const result = await checkout(session, plan, () =>
        setProgress({ plan, phase: "verifying", message: "Confirming payment…" }));
      if (result.kind === "active") {
        setAccount(result.account);
        setProgress({ plan, phase: "done", message: `${plans[plan].name} is active. Your desktop app uses this plan.` });
      } else if (result.kind === "pending") {
        setProgress({ plan, phase: "pending", message: "Awaiting confirmation. Check your plan before paying again." });
      } else {
        setProgress({ plan, phase: "done", message: result.kind === "failed" ? "Payment failed. You can try again." : "Checkout closed." });
        setRefresh(value => value + 1);
      }
    } catch (reason) {
      setProgress({ plan, phase: "done", message: reason instanceof Error ? reason.message : "Checkout unavailable." });
      setRefresh(value => value + 1);
    }
  }

  function action(id: Plan) {
    if (account?.current === id) return <Link className={styles.current} href="/dashboard"><Check size={15} /> Current plan</Link>;
    if (id === "free") return <Link className={styles.action} href={session ? "/dashboard" : "/auth/signup"}>
      {session ? "Dashboard" : "Start free"} <ArrowUpRight size={15} />
    </Link>;
    const label = `Choose ${plans[id].name}`;
    if (session === null) return <Link className={styles.action} href={`/auth/login?plan=${id}`}>{label} <ArrowUpRight size={15} /></Link>;
    if (account && !account.canSubscribe) return <Link className={styles.textLink} href="/contact">Billing help</Link>;
    const available = account?.available.includes(id);
    return <button className={styles.action} disabled={!available || !!busy} onClick={() => void subscribe(id)}>
      {error || available === false ? "Unavailable" : !account ? "Checking…" : label}
    </button>;
  }

  return (
    <Layout>
      <SEO
        title="Aetheria AI Pricing | Free and Paid Plans"
        description="Compare Aetheria AI’s free Core plan with Pro, Elite and Max. Check daily and monthly token allowances, prices and billing periods."
      />
      <div>
        <header className={styles.intro}>
          <h1>Choose <em>your plan.</em></h1>
          <p>Core refreshes daily. Paid plans refresh monthly, including Max, which is billed annually.</p>
          {session && <p className={styles.notice}>
            {error || (account ? `${account.mode === "test" ? "Test mode · " : ""}${session.user.email} · ${plans[account.current].name}` : "Checking your plan…")}{" "}
            {account?.current === "free" && !account.canSubscribe && "An existing subscription needs attention. "}
            {(error || account) && <button disabled={!!busy} onClick={() => setRefresh(v => v + 1)}>Refresh</button>}
          </p>}
        </header>
        <section aria-label="Aetheria plans">
          {(Object.keys(plans) as Plan[]).map(id => (
            <article id={id} className={styles.plan} key={id}>
              <h2><Layers size={20} aria-hidden /> {plans[id].name}</h2>
              <div className={styles.price}>₹{plans[id].price.toLocaleString("en-IN")}<small>/ {plans[id].period}</small></div>
              <div className={styles.allowance}>{allowance(id)}</div>
              {action(id)}
              {progress?.plan === id && <p className={styles.notice} role="status">
                {progress.message}{" "}
                {progress.phase === "pending" && <button onClick={() => setRefresh(v => v + 1)}>Check status</button>}
              </p>}
              {!progress && router.query.plan === id && session && account?.canSubscribe && (
                <p className={styles.notice}>Review the price above, then choose {plans[id].name} to continue to Razorpay.</p>
              )}
            </article>
          ))}
        </section>
        <section className={styles.support} aria-labelledby="billing-title">
          <h2 id="billing-title">Billing and renewals</h2>
          <p>Use the same account as your desktop app. Razorpay handles recurring payments in INR. Pro and Elite renew monthly. Max renews yearly. See <Link href="/terms#billing">billing terms</Link> for cancellation and refund details.</p>
          <Link href="/contact" className={styles.textLink}>Contact billing support <Mail size={16} aria-hidden /></Link>
        </section>
      </div>
    </Layout>
  );
}

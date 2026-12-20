import type { Session } from "./supabaseClient";
import { plans, type BillingStatus, type PaidPlan } from "./plans";

type Payment = {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
};
type Checkout = new (options: {
  key: string;
  subscription_id: string;
  name: string;
  description: string;
  prefill: { email?: string; name?: string };
  theme: { color: string };
  handler: (response: Payment) => void;
  modal: { ondismiss: () => void };
}) => { open(): void; on(event: "payment.failed", handler: () => void): void };

declare global {
  interface Window { Razorpay?: Checkout }
}

async function loadCheckout() {
  if (window.Razorpay) return window.Razorpay;
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  await new Promise<void>((resolve, reject) => {
    const fail = () => {
      script.remove();
      reject(new Error("Razorpay could not load. Check your connection and try again."));
    };
    const timer = setTimeout(fail, 15000);
    script.onerror = () => { clearTimeout(timer); fail(); };
    script.onload = () => { clearTimeout(timer); resolve(); };
    document.head.appendChild(script);
  });
  if (!window.Razorpay) throw new Error("Razorpay is unavailable. Try again later.");
  return window.Razorpay;
}

async function request<T>(token: string, action: string, fields: object): Promise<T> {
  const response = await fetch("/api/billing", {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...fields }), signal: AbortSignal.timeout(45000),
  });
  if (response.status === 401) throw new Error("Your session has expired. Please sign in again.");
  if (response.status === 409) throw new Error("Check your existing subscription or unfinished checkout before starting another.");
  if (!response.ok) throw new Error("Billing is temporarily unavailable. Check your plan before retrying.");
  return response.json();
}

export function getBilling(token: string, refresh = false) {
  return request<BillingStatus>(token, "status", { refresh });
}

export async function checkout(session: Session, plan: PaidPlan, onVerify: () => void) {
  const Razorpay = await loadCheckout();
  const token = session.access_token;
  const { key, subscriptionId } = await request<{ key: string; subscriptionId: string }>(token, "create", { plan });
  let failed = false;
  const payment = await new Promise<Payment | null>((resolve) => {
    const modal = new Razorpay({
      key, subscription_id: subscriptionId, name: "Aetheria AI",
      description: `${plans[plan].name} ${plan === "max" ? "annual" : "monthly"} subscription`,
      prefill: { email: session.user.email, name: session.user.user_metadata?.name },
      theme: { color: "#201f1b" },
      handler: resolve, modal: { ondismiss: () => resolve(null) },
    });
    modal.on("payment.failed", () => { failed = true; });
    modal.open();
  });
  if (!payment) {
    await request(token, "cleanup", { subscriptionId });
    return { kind: failed ? "failed" : "dismissed" } as const;
  }

  onVerify();
  const confirmed = (account: BillingStatus) =>
    account.current === plan && account.subscriptionId === subscriptionId;
  if (payment.razorpay_subscription_id === subscriptionId) {
    try {
      const account = await request<BillingStatus>(token, "verify", {
        subscriptionId, paymentId: payment.razorpay_payment_id, signature: payment.razorpay_signature,
      });
      if (confirmed(account)) return { kind: "active", account } as const;
    } catch {
      // A lost callback can still be reconciled against the server's paid invoice.
    }
  }
  for (const delay of [0, 1500, 3000, 5000]) {
    if (delay) await new Promise(done => setTimeout(done, delay));
    try {
      const account = await getBilling(token, true);
      if (confirmed(account)) return { kind: "active", account } as const;
    } catch {
      // The webhook may still hold the account lock. Keep checkout blocked until confirmed.
    }
  }
  return { kind: "pending" } as const;
}

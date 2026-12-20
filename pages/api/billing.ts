import type { NextApiRequest, NextApiResponse } from "next";
import { plans, isPaidPlan, type BillingStatus } from "../../lib/plans";

export const config = { api: { bodyParser: { sizeLimit: "4kb" } } };

function validId(value: unknown, prefix: string): value is string {
  return typeof value === "string" && value.startsWith(prefix) && /^[a-z]+_[a-zA-Z0-9]{1,64}$/.test(value);
}

function status(summary: Record<string, unknown>): BillingStatus {
  const { plan_type, plans: catalog, billing_mode, razorpay_subscription_id } = summary;
  if ((plan_type !== "free" && !isPaidPlan(plan_type)) || !Array.isArray(catalog) ||
      (billing_mode !== "live" && billing_mode !== "test") ||
      (razorpay_subscription_id != null && !validId(razorpay_subscription_id, "sub_"))) {
    throw new Error("Invalid billing summary");
  }
  const available = catalog.flatMap(entry => {
    const id: unknown = entry?.type;
    if (!isPaidPlan(id)) return [];
    const plan = plans[id];
    return entry.available === true && entry.currency === "INR" && entry.price_inr === plan.price &&
      entry.billing_interval === plan.period && entry.limit_tokens === plan.tokens &&
      entry.interval_label === "month" ? [id] : [];
  });
  return {
    current: plan_type, subscriptionId: razorpay_subscription_id ?? null,
    mode: billing_mode, available,
    canSubscribe: plan_type === "free" && summary.can_create_subscription === true,
  };
}

export default async function billing(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "POST") return res.status(405).end();
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return res.status(401).end();
  const { action, plan, subscriptionId, paymentId, signature } = req.body ?? {};
  if (!["status", "create", "verify", "cleanup"].includes(action) ||
      (action === "create" && !isPaidPlan(plan)) ||
      (["verify", "cleanup"].includes(action) && !validId(subscriptionId, "sub_")) ||
      (action === "verify" && (!validId(paymentId, "pay_") ||
        typeof signature !== "string" || !/^[a-f0-9]{64}$/.test(signature)))) {
    return res.status(400).end();
  }

  async function call(path: string, body?: object) {
    const response = await fetch(`https://api.aetheriaai.website/api/subscription/${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: authorization!, "Content-Type": "application/json" },
      body: JSON.stringify(body), redirect: "error", signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw response;
    const result = await response.json();
    if (result.ok !== true) throw new Error("Invalid subscription response");
    return result;
  }

  try {
    if (action === "cleanup") {
      await call("cleanup", { subscription_id: subscriptionId });
      return res.json({ ok: true });
    }
    if (action === "verify") {
      const result = await call("verify", {
        razorpay_subscription_id: subscriptionId, razorpay_payment_id: paymentId, razorpay_signature: signature,
      });
      return res.json(status(result.summary));
    }

    const state = await call(action === "status" && req.body.refresh === true ? "status?refresh=true" : "status");
    const account = status(state.summary);
    if (action === "status") return res.json(account);
    if (!account.canSubscribe || !account.available.includes(plan)) return res.status(409).end();

    const created = await call("create", { plan_type: plan });
    const updated = status(created.summary);
    if (created.plan_type !== plan || created.checkout_required !== true ||
        !validId(created.subscription_id, "sub_") || updated.subscriptionId !== created.subscription_id ||
        !updated.available.includes(plan) || updated.mode !== account.mode ||
        typeof created.key_id !== "string" || !created.key_id.startsWith(`rzp_${account.mode}_`)) {
      throw new Error("Inconsistent checkout details");
    }
    return res.json({ key: created.key_id, subscriptionId: created.subscription_id });
  } catch (error) {
    const code = error instanceof Response ? error.status : 502;
    console.warn("Billing request failed", { action, code });
    return res.status([400, 401, 403, 409, 429].includes(code) ? code : 502).end();
  }
}

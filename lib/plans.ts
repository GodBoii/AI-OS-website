export const plans = {
  free: { name: "Core", price: 0, period: "month", tokens: 50_000 },
  pro: { name: "Pro", price: 820, period: "month", tokens: 5_000_000 },
  elite: { name: "Elite", price: 8_820, period: "month", tokens: 50_000_000 },
  max: { name: "Max", price: 60_000, period: "year", tokens: 100_000_000 },
} as const;

export type Plan = keyof typeof plans;
export type PaidPlan = Exclude<Plan, "free">;

export function isPaidPlan(value: unknown): value is PaidPlan {
  return value === "pro" || value === "elite" || value === "max";
}

export function allowance(plan: Plan) {
  const count = plans[plan].tokens;
  return plan === "free" ? `${count.toLocaleString("en-IN")} tokens per day`
    : `${count / 1_000_000} million tokens per month`;
}

export function afterLogin(plan: unknown) {
  return isPaidPlan(plan) ? `/pricing?plan=${plan}#${plan}` : "/dashboard";
}

export type BillingStatus = {
  current: Plan;
  subscriptionId: string | null;
  available: PaidPlan[];
  canSubscribe: boolean;
  mode: "live" | "test";
};

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { mkdtempSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

const out = mkdtempSync(join(tmpdir(), "aetheria-billing-"));
after(() => rmSync(out, { recursive: true }));
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "pages/api/billing.ts",
  "lib/checkout.ts", "--outDir", out, "--module", "commonjs", "--target", "es2022",
  "--strict", "--skipLibCheck"]);
const billing = require(join(out, "pages/api/billing")).default;
const { checkout } = require(join(out, "lib/checkout"));
const { afterLogin } = require(join(out, "lib/plans"));

const max = { type: "max", price_inr: 60000, billing_interval: "year", interval_label: "month",
  limit_tokens: 100000000, currency: "INR", available: true };
const summary = { plan_type: "free", plans: [max], billing_mode: "test", can_create_subscription: true };
const session = { user: {}, access_token: "example" };

async function api(body, authorization = "Bearer example") {
  const res = { setHeader() {}, status(code) { this.code = code; return this; },
    end() {}, json(data) { this.data = data; } };
  await billing({ method: "POST", headers: { authorization }, body }, res);
  return res;
}

test("sign-in can return only to known plans", () => {
  assert.equal(afterLogin("max"), "/pricing?plan=max#max");
  assert.equal(afterLogin("//example.com"), "/dashboard");
});

test("reject unsigned, invalid, duplicate or mismatched checkout before creation", async t => {
  let state = summary;
  const fetch = t.mock.method(global, "fetch", async () => Response.json({ ok: true, summary: state }));
  const request = { action: "create", plan: "max" };
  assert.equal((await api(request, "")).code, 401);
  assert.equal((await api({ ...request, plan: "free" })).code, 400);
  assert.equal(fetch.mock.callCount(), 0);
  for (const fields of [{ price_inr: 5000 }, { billing_interval: "month" }, { available: false }, { limit_tokens: 1 }]) {
    state = { ...summary, plans: [{ ...max, ...fields }] };
    assert.equal((await api(request)).code, 409);
  }
  state = { ...summary, can_create_subscription: false };
  assert.equal((await api(request)).code, 409);
  assert.equal(fetch.mock.callCount(), 5);
});

test("forward only the plan and expose only public checkout details", async t => {
  t.mock.method(global, "fetch", async (url, options) => {
    assert.equal(options.headers.Authorization, "Bearer example");
    if (url.endsWith("/status")) return Response.json({ ok: true, summary });
    assert.deepEqual(JSON.parse(options.body), { plan_type: "max" });
    return Response.json({ ok: true, key_id: "rzp_test_example", plan_type: "max", checkout_required: true,
      subscription_id: "sub_A", summary: { ...summary, razorpay_subscription_id: "sub_A" }, subscription: { notes: {} } });
  });
  assert.deepEqual((await api({ action: "create", plan: "max", amount: 1 })).data,
    { key: "rzp_test_example", subscriptionId: "sub_A" });
});

for (const outcome of ["dismiss", "failed", "confirmed", "pending"]) {
  test("Razorpay " + outcome, async t => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const calls = [];
    global.window = { Razorpay: class {
      constructor(options) { this.options = options; }
      on(event, handler) { this.fail = handler; }
      open() {
        if (outcome === "failed") this.fail();
        if (["confirmed", "pending"].includes(outcome)) this.options.handler({
          razorpay_subscription_id: "sub_A", razorpay_payment_id: "pay_B", razorpay_signature: "a".repeat(64),
        });
        this.options.modal.ondismiss();
      }
    }};
    t.after(() => { delete global.window; });
    t.mock.method(global, "fetch", async (_, options) => {
      const { action } = JSON.parse(options.body);
      calls.push(action);
      if (action === "create") return Response.json({ key: "rzp_test_example", subscriptionId: "sub_A" });
      return Response.json({ current: "max", subscriptionId: action === "status" && outcome === "confirmed" ? "sub_A" : "sub_other" });
    });
    const run = checkout(session, "max", () => {});
    for (let i = 0; i < 5; i++) {
      await new Promise(resolve => setImmediate(resolve));
      t.mock.timers.tick(5000);
    }
    const result = await run;
    assert.equal(result.kind, ({ dismiss: "dismissed", confirmed: "active" })[outcome] || outcome);
    if (["dismiss", "failed"].includes(outcome)) assert.deepEqual(calls, ["create", "cleanup"]);
    else assert.deepEqual(calls.slice(0, 3), ["create", "verify", "status"]);
  });
}

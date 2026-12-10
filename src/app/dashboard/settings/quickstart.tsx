"use client";

import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";

const API = process.env.NEXT_PUBLIC_PAYVERVE_PUBLIC_API_URL ?? "https://api.payverve.ng";

const snippets = {
  charge: {
    title: "1. Create a charge",
    note: "From your server, one charge per order. Send the buyer to the checkout_url in the response.",
    code: {
      cURL: `curl -X POST ${API}/charges \\
  -H "Authorization: Bearer $PAYVERVE_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "reference": "ORDER-1042",
    "amount": "15250.00",
    "callback_url": "https://yourshop.com/orders/1042/thanks"
  }'`,
      "Node.js": `const res = await fetch("${API}/charges", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.PAYVERVE_SECRET_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    reference: order.id,          // your own order id, unique per shop
    amount: "15250.00",           // naira
    callback_url: \`https://yourshop.com/orders/\${order.id}/thanks\`,
  }),
});
const { data } = await res.json();
redirect(data.checkout_url);`,
      Python: `import os, requests

res = requests.post(
    "${API}/charges",
    headers={"Authorization": f"Bearer {os.environ['PAYVERVE_SECRET_KEY']}"},
    json={
        "reference": order.id,
        "amount": "15250.00",
        "callback_url": f"https://yourshop.com/orders/{order.id}/thanks",
    },
    timeout=30,
)
checkout_url = res.json()["data"]["checkout_url"]`,
    },
  },
  verify: {
    title: "2. Confirm before you deliver",
    note: "A buyer landing on your callback_url proves nothing. Only trust paid: true from your server, or a signed webhook.",
    code: {
      cURL: `curl ${API}/charges/ORDER-1042 \\
  -H "Authorization: Bearer $PAYVERVE_SECRET_KEY"`,
      "Node.js": `import crypto from "node:crypto";

// Webhook handler: verify the signature on the RAW body.
const expected = crypto
  .createHmac("sha256", process.env.PAYVERVE_WEBHOOK_SECRET)
  .update(rawBody)
  .digest("hex");
const given = req.headers["x-payverve-signature"] ?? "";
const ok = given.length === expected.length &&
  crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
if (!ok) return res.status(401).end();`,
      Python: `import hmac, hashlib, os

expected = hmac.new(
    os.environ["PAYVERVE_WEBHOOK_SECRET"].encode(),
    request.get_data(),            # raw bytes, before json parsing
    hashlib.sha256,
).hexdigest()
if not hmac.compare_digest(expected, request.headers.get("X-Payverve-Signature", "")):
    abort(401)`,
    },
  },
} as const;

type Lang = keyof typeof snippets.charge.code;
const LANGS: Lang[] = ["cURL", "Node.js", "Python"];

export function Quickstart() {
  const [lang, setLang] = useState<Lang>("cURL");
  return (
    <Card>
      <CardHeader title="Quickstart" description="Accept your first payment in two calls."
        action={
          <div className="flex rounded-xl bg-canvas p-1" role="tablist" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${lang === l ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
                {l}
              </button>
            ))}
          </div>
        } />
      <div className="grid gap-6 p-6 xl:grid-cols-2">
        {Object.values(snippets).map((s) => (
          <div key={s.title} className="min-w-0">
            <p className="font-semibold">{s.title}</p>
            <p className="mt-1 text-sm text-muted">{s.note}</p>
            <div className="mt-3"><CodeBlock label={lang} code={s.code[lang]} /></div>
          </div>
        ))}
      </div>
    </Card>
  );
}

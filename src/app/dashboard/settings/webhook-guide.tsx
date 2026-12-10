"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { CodeBlock } from "@/components/ui/code-block";

const handlers = {
  "Node.js": `const crypto = require("crypto");
const express = require("express");
const app = express();

app.post("/payverve/webhook",
  express.raw({ type: "application/json" }),   // raw body, not express.json()
  async (req, res) => {
    const expected = crypto
      .createHmac("sha256", process.env.PAYVERVE_WEBHOOK_SECRET)
      .update(req.body)                         // the exact bytes received
      .digest("hex");
    const given = req.get("X-Payverve-Signature") || "";

    const ok = given.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(given), Buffer.from(expected));
    if (!ok) return res.status(401).end();

    const event = JSON.parse(req.body.toString("utf8"));
    if (event.event === "charge.paid") {
      await markOrderPaid(event.data.reference, event.data.amount); // safe to run twice
    }
    res.status(200).end();
  });`,
  PHP: `<?php
$raw = file_get_contents("php://input");
$expected = hash_hmac("sha256", $raw, getenv("PAYVERVE_WEBHOOK_SECRET"));
$given = $_SERVER["HTTP_X_PAYVERVE_SIGNATURE"] ?? "";

if (!hash_equals($expected, $given)) {
    http_response_code(401);
    exit;
}

$event = json_decode($raw, true);
if ($event["event"] === "charge.paid") {
    mark_order_paid($event["data"]["reference"], $event["data"]["amount"]); // safe to run twice
}
http_response_code(200);`,
  Python: `import hashlib, hmac, os
from flask import Flask, request, abort

app = Flask(__name__)

@app.post("/payverve/webhook")
def payverve_webhook():
    raw = request.get_data()  # the exact bytes received
    expected = hmac.new(os.environ["PAYVERVE_WEBHOOK_SECRET"].encode(),
                        raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, request.headers.get("X-Payverve-Signature", "")):
        abort(401)

    event = request.get_json()
    if event["event"] == "charge.paid":
        mark_order_paid(event["data"]["reference"], event["data"]["amount"])  # safe to run twice
    return "", 200`,
} as const;

type Lang = keyof typeof handlers;
const LANGS = Object.keys(handlers) as Lang[];

const sampleRequest = `POST /payverve/webhook
Content-Type: application/json
X-Payverve-Event: charge.paid
X-Payverve-Signature: 5d41402abc4b2a76b9719d911017c592…

{
  "event": "charge.paid",
  "data": {
    "reference": "ORDER-1042",
    "amount": "15250.00",
    "currency": "NGN",
    "status": "paid",
    "method": "transfer",
    "paid_at": "2026-11-12T14:15:52.004211",
    "charge_code": "_74duiqegQWs8d2RcGJADJpu",
    "settlement_reference": "000013241112141550000123456789"
  }
}`;

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="relative pl-12">
      <span className="absolute left-0 top-0 grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 ring-1 ring-brand-100">
        {n}
      </span>
      <p className="pt-1 font-semibold">{title}</p>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-muted">{children}</div>
    </li>
  );
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="rounded bg-canvas px-1 py-0.5 font-mono text-[12px] text-ink ring-1 ring-line">{children}</code>;
}

function Tip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-canvas p-4">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">{children}</p>
    </div>
  );
}

/**
 * How to build the endpoint the Webhooks card asks for. PayVerve does not
 * issue webhook URLs: the business's developer creates one on their own
 * server, which is the part new owners most often get stuck on.
 */
export function WebhookGuide({ configured }: { configured: boolean }) {
  const [lang, setLang] = useState<Lang>("Node.js");
  // Open for owners who haven't set one up yet; tucked away once they have.
  const [open, setOpen] = useState(!configured);

  // The "How do I get a webhook URL?" link above points here; open the guide
  // when it is followed, even if the owner had closed it.
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#webhook-guide") setOpen(true);
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <Card>
      <div id="webhook-guide" className="scroll-mt-24" />
      <CardHeader
        title="Webhook setup guide"
        description="Where your webhook URL comes from, and how to build it."
        action={
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="webhook-guide-body"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            {open ? "Hide guide" : "Show guide"}
            <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true">
              <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
            </svg>
          </button>
        }
      />

      {open && (
        <div id="webhook-guide-body" className="space-y-8 p-6">
          <div className="rounded-xl bg-brand-50/70 p-4 text-sm leading-relaxed text-brand-900 ring-1 ring-brand-100">
            <p>
              <span className="font-semibold">PayVerve doesn&apos;t give you a webhook URL. You create it.</span>{" "}
              It&apos;s an address on your own website&apos;s server, such as{" "}
              <Mono>https://yourshop.com/payverve/webhook</Mono>, where we tell your system the moment an order is paid.
              Your developer builds it once, then you paste it in the Webhooks box above.
            </p>
            <p className="mt-2">
              Webhooks are optional. Without one, you can still see every payment on the Payments page, and your server
              can check any order with <Mono>GET /charges/&#123;reference&#125;</Mono>.
            </p>
          </div>

          <ol className="space-y-8">
            <Step n={1} title="Add an endpoint to your server">
              <p>
                Create a route that accepts <Mono>POST</Mono> requests. When a buyer pays, PayVerve sends it a JSON
                message like this:
              </p>
              <CodeBlock label="What PayVerve sends" code={sampleRequest} />
            </Step>

            <Step n={2} title="Check the signature on every request">
              <p>
                Anyone can post to a public URL, so make sure each message really came from PayVerve.{" "}
                <Mono>X-Payverve-Signature</Mono> is an HMAC-SHA256 of the <span className="font-medium text-ink">raw request body</span>,
                made with your webhook secret (<Mono>whsec_…</Mono>). Work out the same value and refuse the request with{" "}
                <Mono>401</Mono> if it doesn&apos;t match.
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Use the exact bytes you received. Parsing the JSON and re-encoding it changes them, and the signature won&apos;t match.</li>
                <li>Keep the webhook secret on your server only, in an environment variable such as <Mono>PAYVERVE_WEBHOOK_SECRET</Mono>.</li>
              </ul>
              <div>
                <div className="mb-2 flex w-fit rounded-xl bg-canvas p-1" role="tablist" aria-label="Language">
                  {LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      role="tab"
                      aria-selected={lang === l}
                      onClick={() => setLang(l)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${lang === l ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <CodeBlock label={`${lang} · complete handler`} code={handlers[lang]} />
              </div>
            </Step>

            <Step n={3} title="Answer quickly, and expect repeats">
              <ul className="list-disc space-y-1 pl-5">
                <li>Reply with any <Mono>2xx</Mono> status within <span className="font-medium text-ink">15 seconds</span>. Send emails and other slow work after you reply.</li>
                <li>A failed delivery is retried up to six times in all, over about 1 hour 45 minutes.</li>
                <li>
                  The same event can arrive more than once. Before marking an order paid, check whether it already is, so
                  running it twice does no harm.
                </li>
              </ul>
            </Step>

            <Step n={4} title="Save the URL in the Webhooks box above">
              <p>Paste the full address and confirm with your transaction PIN. The URL must:</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {[
                  "start with https://",
                  "be reachable from the internet (not localhost or 192.168.x.x)",
                  "be the final address: redirects aren't followed",
                  "answer with 2xx within 15 seconds",
                ].map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0 text-success-600" fill="currentColor" aria-hidden="true">
                      <path d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z" />
                    </svg>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </Step>
          </ol>

          <div className="grid gap-4 md:grid-cols-3">
            <Tip title="No developer or website?">
              If you sell on Instagram, WhatsApp or in person, you don&apos;t need a webhook. Leave it off and follow your
              payments on the Payments page.
            </Tip>
            <Tip title="Testing on your own computer?">
              Tools such as ngrok or Cloudflare Tunnel give your local server a temporary public https:// address you
              can save here while you build.
            </Tip>
            <Tip title="Missed a webhook?">
              A payment is never lost. If every attempt fails, the charge is still paid, and{" "}
              <Mono>GET /charges/&#123;reference&#125;</Mono> always gives its real status.
            </Tip>
          </div>
        </div>
      )}
    </Card>
  );
}

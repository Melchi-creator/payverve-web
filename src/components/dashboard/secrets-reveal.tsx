"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { KeyField } from "@/components/ui/copy";
import { Modal } from "@/components/ui/modal";

export type RevealedSecret = { label: string; value: string };

/**
 * Shows secrets that PayVerve will never show again. It cannot be dismissed
 * until the owner confirms they have stored them, and it offers a .env file
 * so nobody has to paste keys into a chat to "save" them.
 */
export function SecretsReveal({
  open, title, secrets, onDone,
}: {
  open: boolean;
  title: string;
  secrets: RevealedSecret[];
  onDone: () => void;
}) {
  const [stored, setStored] = useState(false);

  function download() {
    const env = secrets
      .map((s) => `${s.label.toUpperCase().replace(/[^A-Z]+/g, "_").replace(/_$/, "")}=${s.value}`)
      .join("\n");
    const blob = new Blob([`# PayVerve keys. Keep this file out of version control.\n${env}\n`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payverve.env";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal open={open} onClose={onDone} dismissable={false} size="lg" title={title}
      description="Copy these now and store them in your server's environment variables.">
      <div className="space-y-5">
        <Alert tone="warning" title="You won't see these again">
          PayVerve stores only a fingerprint of your secrets. If you lose one, you can replace it from API &amp; Webhooks, and the old one stops working at once.
        </Alert>
        {secrets.map((s) => <KeyField key={s.label} label={s.label} value={s.value} />)}
        <label className="flex items-start gap-3 rounded-xl border border-line bg-canvas p-3.5 text-sm">
          <input type="checkbox" checked={stored} onChange={(e) => setStored(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-600" />
          <span>I&apos;ve stored these securely. I won&apos;t put them in a browser, mobile app or public code.</span>
        </label>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={download}>Download .env</Button>
          <Button onClick={() => { setStored(false); onDone(); }} disabled={!stored}>Done</Button>
        </div>
      </div>
    </Modal>
  );
}

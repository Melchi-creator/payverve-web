"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CodeInput } from "@/components/ui/code-input";
import { Modal } from "@/components/ui/modal";
import { ApiError } from "@/lib/client";

/** Asks for the transaction PIN before a sensitive change, then runs it. */
export function PinConfirm({
  open, onClose, title, description, confirmLabel, danger = false, onConfirm, children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: (pin: string) => Promise<void>;
  children?: ReactNode;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);

  function close() {
    if (loading) return;
    setPin("");
    setError(null);
    onClose();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onConfirm(pin);
      setPin("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "That didn't work. Try again.");
      setPin("");
      setAttempt((a) => a + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={close} title={title} description={description}>
      <form onSubmit={submit} className="space-y-5">
        {children}
        {error && <Alert tone="danger">{error}</Alert>}
        <div>
          <p className="mb-2 text-sm font-medium">Transaction PIN</p>
          <CodeInput key={attempt} length={4} value={pin} onChange={setPin} secret autoFocus label="Transaction PIN" invalid={Boolean(error)} />
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={close} disabled={loading}>Cancel</Button>
          <Button type="submit" variant={danger ? "danger" : "primary"} loading={loading} disabled={pin.length !== 4}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccountStore } from "@/lib/stores/account-store";
import { AuthForm, type AuthMode } from "./auth-form";

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * "Save your plans" sheet, shown after someone shares a plan. Makes an account
 * or signs in to one. What is on the device moves into it (see `AccountSync`).
 * A native <dialog>, so focus trapping and Escape come for free.
 */
export function SaveAnswersDialog({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const dismissNudge = useAccountStore((s) => s.dismissNudge);
  const [mode, setMode] = useState<AuthMode>("sign-up");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function notNow() {
    dismissNudge();
    onClose();
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="save-answers-title"
      className="m-0 mt-auto w-full max-w-none rounded-t-card glass glass-blur bg-transparent p-6 pb-8 text-card-foreground backdrop:bg-foreground/8 backdrop:backdrop-blur-xs open:animate-rise-in sm:m-auto sm:max-w-md sm:rounded-card sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="save-answers-title" className="text-[28px] leading-tight font-semibold">
          {done ? "You're signed in" : "Keep this plan"}
        </h2>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="size-9 shrink-0"
          aria-label="Close"
          onClick={done ? onClose : notNow}
        >
          <X aria-hidden />
        </Button>
      </div>

      {done ? (
        <div className="mt-4 flex flex-col gap-6">
          <p role="status" className="flex gap-3 text-[17px] text-muted-foreground">
            <Check aria-hidden className="mt-1 size-5 shrink-0 text-success" />
            Your answers and plans now save to your account.
          </p>
          <Button type="button" size="lg" onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-5">
          <p className="text-[17px] text-muted-foreground">
            Save your plans and answers to an account, and open them on any device.
          </p>
          <AuthForm mode={mode} onModeChange={setMode} onDone={() => setDone(true)} />
          <Button type="button" variant="ghost" onClick={notNow}>
            Not now
          </Button>
        </div>
      )}
    </dialog>
  );
}

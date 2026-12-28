"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FieldError } from "@/components/onboarding/field-error";
import { Button } from "@/components/ui/button";
import { useSavePlan } from "@/lib/hooks/use-save-plan";
import { useAccountStore } from "@/lib/stores/account-store";
import { AuthForm, type AuthMode } from "./auth-form";

interface Props {
  planId: string;
  onClose: () => void;
}

/**
 * For someone signed out who wants to keep a plan. Makes an account or signs in
 * to one, then saves the plan to it. Show it by rendering it.
 * A native <dialog>, so focus trapping and Escape come for free.
 */
export function SavePlanDialog({ planId, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const dismissNudge = useAccountStore((s) => s.dismissNudge);
  const [mode, setMode] = useState<AuthMode>("sign-up");
  const [signedIn, setSignedIn] = useState(false);
  const save = useSavePlan(planId);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function notNow() {
    dismissNudge();
    onClose();
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="save-plan-title"
      className="m-0 mt-auto w-full max-w-none rounded-t-card glass glass-blur bg-transparent p-6 pb-8 text-card-foreground backdrop:bg-foreground/8 backdrop:backdrop-blur-xs open:animate-rise-in sm:m-auto sm:max-w-md sm:rounded-card sm:p-8"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="save-plan-title" className="text-[28px] leading-tight font-semibold">
          {save.isSuccess ? "Plan saved" : signedIn ? "You're signed in" : "Keep this plan"}
        </h2>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="size-9 shrink-0"
          aria-label="Close"
          onClick={signedIn ? onClose : notNow}
        >
          <X aria-hidden />
        </Button>
      </div>

      {signedIn ? (
        <div className="mt-4 flex flex-col gap-6">
          <p role="status" className="text-[17px] text-muted-foreground">
            {save.isPending && "Saving your plan..."}
            {save.isSuccess && "Find it any time under Account, on any device."}
          </p>
          <FieldError
            id="save-plan-dialog-error"
            message={save.isError ? "We couldn't save your plan. Try again." : undefined}
          />
          {save.isError ? (
            <Button type="button" size="lg" onClick={() => save.mutate()}>
              Try again
            </Button>
          ) : (
            <Button type="button" size="lg" disabled={save.isPending} onClick={onClose}>
              Done
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-5">
          <p className="text-[17px] text-muted-foreground">
            Save it to an account, and open it on any device.
          </p>
          <AuthForm
            mode={mode}
            onModeChange={setMode}
            onDone={() => {
              setSignedIn(true);
              save.mutate();
            }}
          />
          <Button type="button" variant="ghost" onClick={notNow}>
            Not now
          </Button>
        </div>
      )}
    </dialog>
  );
}

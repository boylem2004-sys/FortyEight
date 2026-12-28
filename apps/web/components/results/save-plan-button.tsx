"use client";

import { Bookmark, Check } from "lucide-react";
import { useState } from "react";
import { SavePlanDialog } from "@/components/account/save-plan-dialog";
import { FieldError } from "@/components/onboarding/field-error";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/hooks/use-account";
import { useSavePlan } from "@/lib/hooks/use-save-plan";
import { usePlansStore } from "@/lib/stores/plans-store";

/**
 * The only way a plan gets into an account. Until then it lives on this device.
 * It comes back after any change, since the saved copy is then out of date.
 */
export function SavePlanButton({ planId }: { planId: string }) {
  const account = useAccount();
  const unsaved = usePlansStore((s) => s.unsaved.includes(planId));
  const save = useSavePlan(planId);
  const [dialogOpen, setDialogOpen] = useState(false);
  const saved = account.status === "signed-in" && !unsaved;

  return (
    <div className="flex flex-col items-end gap-2">
      {saved ? (
        <p role="status" className="flex h-11 items-center gap-1.5 text-sm font-semibold">
          <Check aria-hidden className="size-4" />
          Saved to your account
        </p>
      ) : (
        <Button
          disabled={save.isPending || account.status === "loading"}
          onClick={() => (account.status === "signed-in" ? save.mutate() : setDialogOpen(true))}
        >
          <Bookmark aria-hidden />
          {save.isPending ? "Saving..." : "Save plan to my account"}
        </Button>
      )}
      <FieldError
        id="save-plan-error"
        message={save.isError ? "We couldn't save your plan. Try again." : undefined}
      />
      {dialogOpen && <SavePlanDialog planId={planId} onClose={() => setDialogOpen(false)} />}
    </div>
  );
}

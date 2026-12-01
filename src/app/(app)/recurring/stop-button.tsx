"use client";

import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { deleteRecurringAction } from "./actions";
import { Button } from "@/components/ui/button";

export function StopButton({ id }: { id: string }) {
  const [pending, setPending] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      aria-label="Stop repeating"
      className="text-destructive hover:text-destructive"
      onClick={async () => {
        if (!confirm("Stop repeating this? Entries already added stay in your list.")) return;
        setPending(true);
        try {
          await deleteRecurringAction(id);
        } catch {
          alert("Could not stop this one.");
          setPending(false);
        }
      }}
    >
      <Trash2Icon className="size-4" />
    </Button>
  );
}

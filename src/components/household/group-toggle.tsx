"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** "Group by" switch for the combined transactions list: by date (default) or by person. */
export function GroupToggle({ selected }: { selected: "date" | "person" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function choose(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "person") params.set("group", "person");
    else params.delete("group");
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground text-xs">Group by</span>
      <ToggleGroup
        value={[selected]}
        onValueChange={(v) => v[0] && choose(v[0])}
        variant="outline"
        className="rounded-xl"
      >
        <ToggleGroupItem value="date" className="h-8 rounded-lg px-3 text-xs">
          Date
        </ToggleGroupItem>
        <ToggleGroupItem value="person" className="h-8 rounded-lg px-3 text-xs">
          Person
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type Person = { id: string; name: string };

/** Both / Me / <partner> switch. Stored in the `by` URL param so it survives other filters. */
export function PersonSwitch({ people, selected }: { people: Person[]; selected?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  if (people.length === 0) return null;

  function choose(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "both") params.delete("by");
    else params.set("by", value);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <ToggleGroup
      value={[selected ?? "both"]}
      onValueChange={(v) => v[0] && choose(v[0])}
      variant="outline"
      className="w-fit rounded-xl"
      aria-label="Whose spending to show"
    >
      <ToggleGroupItem value="both" className="h-9 rounded-lg px-3">
        Both
      </ToggleGroupItem>
      {people.map((p) => (
        <ToggleGroupItem key={p.id} value={p.id} className="h-9 rounded-lg px-3">
          {p.name}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

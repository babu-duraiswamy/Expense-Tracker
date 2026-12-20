"use client";

import { PlusIcon } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import type { Category, Transaction } from "@/db/schema";
import { NEED_OR_WANT_LABELS } from "@/lib/constants";
import { todayIST } from "@/lib/dates";
import { formatINR, paiseToInput, toPaise } from "@/lib/money";
import { expandNoteShortcut } from "@/lib/transactions/note-shortcuts";
import { createTransactionAction, updateTransactionAction } from "@/app/(app)/transactions/actions";
import { DateInput } from "@/components/date-input";
import { NewCategoryDialog } from "@/components/transactions/new-category-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const NEW_CATEGORY = "__new__";

type TxnType = "expense" | "income";

type Props = {
  expenseCategories: Category[];
  incomeCategories: Category[];
} & (
  | {
      mode: "create";
      today: string;
      defaultType?: TxnType;
      transaction?: undefined;
    }
  | {
      mode: "edit";
      transaction: Transaction;
      today?: undefined;
      defaultType?: undefined;
    }
);

export function TransactionForm(props: Props) {
  const { expenseCategories, incomeCategories, mode, transaction } = props;
  const action = mode === "create" ? createTransactionAction : updateTransactionAction;
  const [error, formAction, pending] = useActionState(action, undefined);
  const [type, setType] = useState<TxnType>(
    transaction?.type === "income"
      ? "income"
      : mode === "create" && props.defaultType === "income"
        ? "income"
        : "expense",
  );
  type CategoryOption = Pick<Category, "id" | "name" | "needOrWant">;
  const [lists, setLists] = useState<Record<TxnType, CategoryOption[]>>({
    expense: expenseCategories,
    income: incomeCategories,
  });
  const [categoryId, setCategoryId] = useState<string | null>(transaction?.categoryId ?? null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amount, setAmount] = useState(transaction ? paiseToInput(transaction.amountMinor) : "");
  const [note, setNote] = useState(transaction?.note ?? "");
  const categories = lists[type];
  const typeahead = useRef<{ text: string; timer?: ReturnType<typeof setTimeout> }>({ text: "" });

  // Typing letters on the closed category field picks the matching category ("per" → Personal care).
  function pickCategoryByTyping(char: string) {
    const t = typeahead.current;
    clearTimeout(t.timer);
    t.text += char.toLowerCase();
    t.timer = setTimeout(() => (t.text = ""), 800);
    const named = (c: { name: string }) => c.name.toLowerCase();
    const match =
      categories.find((c) => named(c).startsWith(t.text)) ??
      categories.find((c) => named(c).includes(t.text));
    if (match) setCategoryId(match.id);
  }
  // When the user types a sum like "30 + 40", show the total. The server re-parses the text.
  const sumTotal = (() => {
    if (!amount.includes("+")) return null;
    try {
      return toPaise(amount);
    } catch {
      return null;
    }
  })();

  function switchType(next: TxnType) {
    setType(next);
    setCategoryId(null);
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5"
      // Capture phase, so this runs before the dropdown's own key handling.
      onKeyDownCapture={(e) => {
        const target = e.target as HTMLElement;
        const onClosedCategory =
          target.id === "categoryId" && target.getAttribute("aria-expanded") !== "true";
        if (!onClosedCategory || e.metaKey || e.ctrlKey || e.altKey || e.nativeEvent.isComposing) {
          return;
        }
        if (e.key.length === 1 && e.key !== " ") {
          e.preventDefault();
          e.stopPropagation();
          pickCategoryByTyping(e.key);
        } else if (e.key === "Enter" && categoryId) {
          // A category is already chosen, so Enter saves instead of reopening the list.
          e.preventDefault();
          e.stopPropagation();
          if (!pending) e.currentTarget.requestSubmit();
        }
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
        const target = e.target as HTMLElement;
        // Ignore keys from the category dialog / dropdown, which render outside this form.
        if (!e.currentTarget.contains(target)) return;
        const isTextField = target.tagName === "INPUT" || target.tagName === "TEXTAREA";
        // Enter saves from any field. In the note, Shift+Enter still starts a new line.
        const saves = e.metaKey || e.ctrlKey || (isTextField && !e.shiftKey);
        if (!saves) return;
        e.preventDefault();
        if (!categoryId) {
          // Can't save without a category: take the user there instead of showing an error.
          document.getElementById("categoryId")?.focus();
          return;
        }
        if (!pending) e.currentTarget.requestSubmit();
      }}
    >
      {mode === "edit" && <input type="hidden" name="id" value={transaction.id} />}
      <input type="hidden" name="type" value={type} />

      <div className="flex flex-col gap-1.5">
        <Label>Type</Label>
        <ToggleGroup
          value={[type]}
          onValueChange={(v) => {
            if (v[0]) switchType(v[0] as TxnType);
          }}
          variant="outline"
          className="w-full"
        >
          <ToggleGroupItem value="expense" className="flex-1">
            Expense
          </ToggleGroupItem>
          <ToggleGroupItem value="income" className="flex-1">
            Income
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="amount">Amount (₹)</Label>
        <Input
          id="amount"
          name="amountMinor"
          inputMode="text"
          autoComplete="off"
          placeholder="0.00 or 30 + 40 + 100"
          className="h-12 text-lg font-semibold"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus={mode === "create"}
          required
        />
        {sumTotal !== null && (
          <p className="text-muted-foreground text-sm">= {formatINR(sumTotal)}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="categoryId">Category</Label>
        <Select
          name="categoryId"
          value={categoryId}
          onValueChange={(v) => {
            if (v === NEW_CATEGORY) {
              setDialogOpen(true);
              return;
            }
            setCategoryId(v);
          }}
        >
          <SelectTrigger id="categoryId" className="h-10 w-full">
            <SelectValue>
              {(value: string | null) =>
                value ? categories.find((c) => c.id === value)?.name : "Choose a category"
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {categories.length === 0 && (
              <div className="text-muted-foreground px-2 py-1.5 text-sm">
                No {type} categories yet.
              </div>
            )}
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
                {c.needOrWant && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {NEED_OR_WANT_LABELS[c.needOrWant]}
                  </span>
                )}
              </SelectItem>
            ))}
            <SelectSeparator />
            <SelectItem value={NEW_CATEGORY}>
              <span className="text-primary inline-flex items-center gap-1.5 font-medium">
                <PlusIcon className="size-3.5" />
                New category
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
        <NewCategoryDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          kind={type}
          onCreated={(created) => {
            setLists((prev) => ({
              ...prev,
              [created.kind]: [...prev[created.kind], created],
            }));
            if (created.kind === type) setCategoryId(created.id);
          }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="occurredOn">Date</Label>
        <DateInput
          id="occurredOn"
          name="occurredOn"
          defaultValue={transaction?.occurredOn ?? props.today ?? todayIST()}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="note">Note (optional)</Label>
        <Textarea
          id="note"
          name="note"
          rows={2}
          maxLength={280}
          value={note}
          onChange={(e) => setNote(expandNoteShortcut(e.target.value))}
        />
        <p className="text-muted-foreground text-xs">Enter saves · Shift+Enter for a new line</p>
      </div>

      {mode === "create" && (
        <label className="flex items-start gap-3 rounded-lg border p-3">
          <input type="checkbox" name="repeatMonthly" className="mt-0.5 size-5 accent-current" />
          <span className="flex flex-col text-sm">
            <span className="font-medium">Repeat every month</span>
            <span className="text-muted-foreground">
              Added automatically on the same day each month (skips months without that day).
            </span>
          </span>
        </label>
      )}

      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}

      <Button type="submit" disabled={pending} size="lg" className="h-11 w-full text-base">
        {pending ? "Saving…" : mode === "create" ? "Save transaction" : "Save changes"}
      </Button>
    </form>
  );
}

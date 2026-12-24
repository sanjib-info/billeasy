"use client";

import { useActionState } from "react";
import { changeBillStatus } from "@/lib/actions/bill-status";
import { initialBillStatusState, paymentModeLabels, paymentModes } from "@/lib/bill-status";

export function BillStatusForm({ billId, status }: { billId: string; status: "PAID" | "UNPAID" }) {
  const [state, formAction, isPending] = useActionState(changeBillStatus, initialBillStatusState);
  const isPaid = status === "PAID";

  return (
    <form action={formAction} className="bill-stack">
      <input type="hidden" name="billId" value={billId} />
      <input type="hidden" name="intent" value={isPaid ? "unmark" : "mark"} />
      {isPaid ? (
        <label className="bill-check">
          <input type="checkbox" name="confirmation" value="yes" required />
          <span>I confirm this bill should be marked unpaid.</span>
        </label>
      ) : (
        <label className="bill-stack">
          Payment mode
          <select name="paymentMode" required defaultValue="" className="bill-field">
            <option value="" disabled>Choose a mode</option>
            {paymentModes.map((mode) => <option key={mode} value={mode}>{paymentModeLabels[mode]}</option>)}
          </select>
        </label>
      )}
      <button type="submit" disabled={isPending} className="bill-button">
        {isPending ? "Saving…" : isPaid ? "Mark as unpaid" : "Mark as paid"}
      </button>
      {state.message && <p role={state.success ? "status" : "alert"} className={state.success ? "bill-muted" : "bill-error"}>{state.message}</p>}
    </form>
  );
}

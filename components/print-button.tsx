"use client";

import { useState, useTransition } from "react";
import { requestBillPrint } from "@/lib/actions/print";

export function PrintButton({ billId }: { billId: string }) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function printBill() {
    setMessage("");
    startTransition(async () => {
      try {
        if (!(await requestBillPrint(billId))) {
          setMessage("This paid bill is unavailable. Return to the bill and try again.");
          return;
        }
        window.print();
      } catch {
        setMessage("The print request could not be verified. Please try again.");
      }
    });
  }

  return (
    <div className="bill-stack">
      <button type="button" className="bill-button" onClick={printBill} disabled={pending}>
        {pending ? "Preparing print…" : "Print bill"}
      </button>
      {message && <p role="alert" className="bill-error">{message}</p>}
    </div>
  );
}

"use client";

import { useId, useRef } from "react";

export function ConfirmDelete({ action, field, value, item, description }: {
  action: (formData: FormData) => void | Promise<void>;
  field: string;
  value: string;
  item: string;
  description: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button type="button" className="delete-button" onClick={() => dialog.current?.showModal()}>
        Delete {item}
      </button>
      <dialog ref={dialog} className="delete-dialog" aria-labelledby={titleId}>
        <form action={action} className="bill-stack" onSubmit={() => dialog.current?.close()}>
          <h2 id={titleId} className="bill-section-title">Delete {item}?</h2>
          <p className="bill-muted">{description}</p>
          <input type="hidden" name={field} value={value} />
          <div className="bill-row">
            <button type="button" className="bill-secondary-button" onClick={() => dialog.current?.close()}>Cancel</button>
            <button type="submit" name="confirmDelete" value="yes" className="delete-button">Delete {item}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}

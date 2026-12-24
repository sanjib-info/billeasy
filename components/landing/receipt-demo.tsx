"use client";

import { useState } from "react";
import { SampleReceipt, type PaperLayout } from "./sample-receipt";

const layouts: { value: PaperLayout; label: string }[] = [
  { value: "thermal58", label: "58mm" },
  { value: "thermal80", label: "80mm" },
  { value: "a4", label: "A4" },
];

export function ReceiptDemo() {
  const [layout, setLayout] = useState<PaperLayout>("thermal80");

  return (
    <div className="demo-interactive">
      <fieldset className="demo-options">
        <legend>Choose a paper size</legend>
        <div className="demo-option-list">
          {layouts.map((option) => (
            <label key={option.value} className="demo-option">
              <input
                type="radio"
                name="paper-size"
                value={option.value}
                checked={layout === option.value}
                onChange={() => setLayout(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="demo-paper" aria-live="polite">
        <SampleReceipt layout={layout} />
      </div>
    </div>
  );
}

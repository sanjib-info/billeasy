"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export function HomeEntryLink() {
  const { data: session } = useSession();
  const signedIn = Boolean(session?.user);

  return (
    <Link href={signedIn ? "/dashboard" : "/signup"} className="bill-button">
      {signedIn ? "Open dashboard" : "Start free"} <span aria-hidden="true">→</span>
    </Link>
  );
}

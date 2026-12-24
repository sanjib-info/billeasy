import type { Metadata } from "next";
import Link from "next/link";
import { publicOpenGraphImage } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Privacy | BillEasy",
  description: "Read the draft BillEasy privacy information and its legal review status.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy | BillEasy", description: "Draft privacy information for BillEasy.", url: "/privacy", images: [publicOpenGraphImage] },
};

export default function PrivacyPage() {
  return (
    <main className="public-info landing-container landing-section">
      <p className="landing-kicker">Legal information</p>
      <h1>Privacy</h1>
      <article className="shop-guide-article">
        <p><strong>Draft placeholder for legal review.</strong> This page is being prepared and is not a final privacy policy.</p>
        <section>
          <h2>Information used in the workspace</h2>
          <p>BillEasy uses your sign-in details to manage your account. Your workspace stores shop templates, products, customer names and phone numbers you enter, and bill records. Passwords are stored as hashes.</p>
        </section>
        <section>
          <h2>Shop records and sharing</h2>
          <p>Each account accesses its own records. BillEasy does not sell customer data or process payments. If you choose to share a paid bill through WhatsApp, the draft opens in that service for you to review and send.</p>
        </section>
        <section>
          <h2>Changes and retention</h2>
          <p>You can edit saved customer details or remove a customer from the customer book. Existing bills keep the details saved when they were created. Retention periods and privacy rights still need to be confirmed during legal review.</p>
        </section>
      </article>
      <Link className="landing-text-link" href="/">Back to BillEasy</Link>
    </main>
  );
}

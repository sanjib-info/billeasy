import type { Metadata } from "next";
import Link from "next/link";
import { publicOpenGraphImage } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Terms | BillEasy",
  description: "Read the draft BillEasy terms of use and their legal review status.",
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms | BillEasy", description: "Draft terms of use for BillEasy.", url: "/terms", images: [publicOpenGraphImage] },
};

export default function TermsPage() {
  return (
    <main className="public-info landing-container landing-section">
      <p className="landing-kicker">Legal information</p>
      <h1>Terms</h1>
      <article className="shop-guide-article">
        <p><strong>Draft placeholder for legal review.</strong> These terms are being prepared and are not a final agreement.</p>
        <section>
          <h2>Using BillEasy</h2>
          <p>BillEasy helps a shop owner prepare, record and print bills. The app is free and does not charge per bill. Customers pay the shop directly. A paid status is a record entered by the owner and does not verify receipt of money.</p>
        </section>
        <section>
          <h2>Account and bill records</h2>
          <p>Keep your sign-in details secure and review shop, item and customer information before saving a bill. Printing and sharing are available for bills marked paid. Printer settings and external sharing services are controlled outside BillEasy.</p>
        </section>
        <section>
          <h2>Review before launch</h2>
          <p>Account responsibilities, service availability, record retention and other legal terms require review before these terms are published as an agreement.</p>
        </section>
      </article>
      <Link className="landing-text-link" href="/">Back to BillEasy</Link>
    </main>
  );
}

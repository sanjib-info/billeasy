import type { Metadata } from "next";
import Link from "next/link";
import { HomeEntryLink } from "@/components/landing/home-entry-link";
import { LandingSplash } from "@/components/landing/landing-splash";
import { ReceiptDemo } from "@/components/landing/receipt-demo";
import { ReceiptMotion } from "@/components/landing/receipt-motion";
import { SectionMotion } from "@/components/landing/section-motion";
import { SampleReceipt } from "@/components/landing/sample-receipt";
import { publicOpenGraphImage } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "BillEasy | Free billing for small shops",
  description: "Create, track and print clear bills for your shop with BillEasy. Free for shop owners, with no payment processing.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "BillEasy | Free billing for small shops",
    description: "Create, track and print clear bills for your shop. Free for shop owners.",
    type: "website",
    url: "/",
    images: [publicOpenGraphImage],
  },
};

const steps = [
  { title: "Set up your shop", text: "Create a free account and add your shop details to a bill template." },
  { title: "Add your usual items", text: "Save product names and prices. Add customers you want to find again." },
  { title: "Make and print a bill", text: "Add quantities, mark the bill paid when you receive payment, then print it." },
];

const features = [
  { title: "Paper that fits", text: "Choose a 58mm or 80mm thermal roll, or an A4 page." },
  { title: "Bills you can find", text: "Open past bills and see which ones you have marked paid." },
  { title: "Your shop details", text: "Reuse your shop name, address and footer on new bills." },
  { title: "A view of the counter", text: "See bill counts and recorded sales on your dashboard." },
];

const shops = [
  { slug: "kirana-stores", name: "Kirana stores", text: "Everyday groceries and counter sales." },
  { slug: "tailors", name: "Tailors", text: "A bill for each stitching or alteration job." },
  { slug: "repair-shops", name: "Repair shops", text: "Parts and service charges on one bill." },
  { slug: "salons", name: "Salons", text: "Service bills ready for printing." },
];

const questions = [
  { question: "Is BillEasy free?", answer: "Yes. BillEasy is free to use and does not charge per bill." },
  { question: "Does BillEasy collect payments?", answer: "No. Customers pay your shop directly. You can manually mark a bill paid to keep your own record." },
  { question: "Can I use a thermal printer?", answer: "Yes. Choose a 58mm or 80mm layout, or A4 for a regular printer. Select the matching paper size in your browser’s print dialog." },
  { question: "Can another shop see my bills?", answer: "Each signed-in shop can access only its own bills and records." },
];

const applicationData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "BillEasy",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
};

export default function HomePage() {
  return (
    <main className="landing-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(applicationData).replace(/</g, "\\u003c") }} />
      <LandingSplash />
      <SectionMotion />
      <section className="landing-hero landing-container">
        <div className="hero-copy" data-reveal="left">
          <p className="landing-kicker"><span className="kicker-mark" aria-hidden="true" /> The shop billing desk</p>
          <h1>Bills for your shop. <span>Free forever.</span></h1>
          <p className="hero-description">Make clear bills, keep a record, and print on your thermal or A4 printer.</p>
          <div className="hero-actions">
            <HomeEntryLink />
            <Link href="#demo" className="landing-text-link">Explore the sample <span aria-hidden="true">↓</span></Link>
          </div>
          <p className="hero-note">No payment setup. No per-bill fees.</p>
        </div>
        <figure className="hero-receipt-stage">
          <figcaption><span>Thermal print</span><span>01 / 80mm</span></figcaption>
          <div className="printer-display">
            <div className="printer-slot" aria-hidden="true" />
            <ReceiptMotion><SampleReceipt /></ReceiptMotion>
          </div>
          <span className="stage-caption">Sample bill · example data</span>
        </figure>
      </section>

      <div className="landing-container hero-specs" aria-label="Supported bill formats">
        <span data-reveal="up"><strong>58mm</strong> Thermal roll</span>
        <span data-reveal="up"><strong>80mm</strong> Thermal roll</span>
        <span data-reveal="up"><strong>A4</strong> Standard page</span>
      </div>

      <section id="how-it-works" className="landing-band">
        <div className="landing-container landing-section steps-section">
          <div className="section-intro" data-reveal="left">
            <p className="landing-kicker">01 / Getting started</p>
            <h2>From shop setup to a printed bill.</h2>
          </div>
          <ol className="landing-steps">
            {steps.map((step, index) => (
              <li key={step.title} data-reveal="up">
                <span className="step-number" aria-hidden="true">0{index + 1}</span>
                <div><h3>{step.title}</h3><p>{step.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="landing-container landing-section features-section">
        <div className="section-intro" data-reveal="left">
          <p className="landing-kicker">02 / At the counter</p>
          <h2>Everything in its place.</h2>
          <p>Keep the details you use every day close at hand.</p>
        </div>
        <div className="feature-list">
          {features.map((feature, index) => (
            <article key={feature.title} data-reveal="up">
              <span className="feature-index" aria-hidden="true">0{index + 1}</span>
              <h3>{feature.title}</h3><p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="demo" className="landing-band">
        <div className="landing-container landing-section demo-section">
          <div className="section-intro" data-reveal="left">
            <p className="landing-kicker">03 / Try the sample</p>
            <h2>See the paper sizes.</h2>
            <p>Switch between layouts using this sample bill. Nothing is saved.</p>
          </div>
          <div data-reveal="right"><ReceiptDemo /></div>
        </div>
      </section>

      <section id="who-its-for" className="landing-container landing-section shops-section">
        <div className="section-intro" data-reveal="left">
          <p className="landing-kicker">04 / Who it’s for</p>
          <h2>Made for neighbourhood shops.</h2>
        </div>
        <div className="shop-links">
          {shops.map((shop) => (
            <Link href={`/for/${shop.slug}`} key={shop.slug} data-reveal="up">
              <span><strong>{shop.name}</strong><small>{shop.text}</small></span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="landing-trust">
        <div className="landing-container landing-section trust-section">
          <div className="section-intro" data-reveal="left"><p className="landing-kicker">The BillEasy promise</p><h2>Simple terms for your shop.</h2></div>
          <ul>
            <li data-reveal="up"><strong>Free to use.</strong> No subscription or per-bill charge.</li>
            <li data-reveal="up"><strong>Your data is yours.</strong> We do not sell customer data.</li>
            <li data-reveal="up"><strong>Separate shop records.</strong> Each shop sees only its own bills.</li>
          </ul>
        </div>
      </section>

      <section id="faq" className="landing-container landing-section faq-section">
        <div className="section-intro" data-reveal="left"><p className="landing-kicker">05 / Common questions</p><h2>Good to know.</h2></div>
        <div className="faq-list">
          {questions.map((item) => (
            <details key={item.question} data-reveal="up"><summary>{item.question}</summary><p>{item.answer}</p></details>
          ))}
        </div>
      </section>
    </main>
  );
}

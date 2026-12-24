import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isShopSlug, shopGuides, shopSlugs } from "@/lib/shop-guides";
import { publicOpenGraphImage } from "@/lib/site-url";

type PageProps = { params: Promise<{ "shop-type": string }> };

export function generateStaticParams() {
  return shopSlugs.map((slug) => ({ "shop-type": slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = (await params)["shop-type"];
  if (!isShopSlug(slug)) return { title: "Shop guide not found | BillEasy" };
  const guide = shopGuides[slug];
  const url = `/for/${slug}`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: { title: guide.title, description: guide.description, url, type: "website", images: [publicOpenGraphImage] },
  };
}

export default async function ShopGuidePage({ params }: PageProps) {
  const slug = (await params)["shop-type"];
  if (!isShopSlug(slug)) notFound();
  const guide = shopGuides[slug];

  return (
    <main className="public-info landing-container landing-section shop-guide">
      <header className="section-intro">
        <Link href="/#who-its-for" className="landing-text-link">All shop types</Link>
        <p className="landing-kicker"><span className="kicker-mark" aria-hidden="true" /> Shop guide</p>
        <h1>Billing for {guide.name.toLowerCase()}</h1>
      </header>
      <article className="shop-guide-article">
        <p className="shop-guide-intro">{guide.introduction}</p>
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.text}</p>
          </section>
        ))}
      </article>
      <div className="shop-guide-action">
        <p>Ready to set up your shop?</p>
        <Link href="/signup" className="bill-button">Start free</Link>
      </div>
    </main>
  );
}

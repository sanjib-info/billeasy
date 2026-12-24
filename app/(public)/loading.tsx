import { BrandLoader } from "@/components/brand-loader";

export default function PublicLoading() {
  return (
    <main className="landing-container public-loading" aria-busy="true">
      <BrandLoader label="Loading page…" />
      <div aria-hidden="true" className="loading-line" />
      <div aria-hidden="true" className="loading-line loading-line-short" />
    </main>
  );
}

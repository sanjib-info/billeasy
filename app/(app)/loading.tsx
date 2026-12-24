import { BrandLoader } from "@/components/brand-loader";

export default function WorkspaceLoading() {
  return (
    <div className="workspace-loading" aria-busy="true">
      <BrandLoader label="Loading your workspace…" />
      <div className="loading-line" aria-hidden="true" />
      <div className="loading-line loading-line-short" aria-hidden="true" />
    </div>
  );
}

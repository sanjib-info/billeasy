export function LoaderMark() {
  return (
    <span className="loader-mark" aria-hidden="true">
      <span /><span /><span /><span />
    </span>
  );
}

export function BrandLoader({ label }: { label: string }) {
  return (
    <div className="brand-loader" role="status">
      <LoaderMark />
      <span>{label}</span>
    </div>
  );
}

import Link from "next/link";

export function EmptyState({ title, description, href, action }: {
  title: string;
  description: string;
  href: string;
  action: string;
}) {
  return (
    <div className="workspace-empty">
      <h3>{title}</h3>
      <p>{description}</p>
      <Link href={href} className="bill-secondary-button">{action}</Link>
    </div>
  );
}

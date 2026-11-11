import type { ReactNode } from "react";

/** A link that opens in a new tab, with the hint for screen readers. */
export function ExternalLink({
  href,
  hint,
  className,
  children,
}: {
  href: string;
  /** dict.newTabHint */
  hint: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="vh"> ({hint})</span>
    </a>
  );
}

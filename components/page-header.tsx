import type { ReactNode } from "react";

export function PageHeader({
  section,
  title,
  description,
  badge,
  action,
}: {
  section: string;
  title: string;
  description: string;
  badge?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2.5">
          <span className="eyebrow">{section}</span>
          {badge}
        </div>
        <h1 className="text-[29px] leading-[1.12] font-bold tracking-[-0.045em] sm:text-[34px]">{title}</h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted sm:text-sm">{description}</p>
      </div>
      {action}
    </header>
  );
}

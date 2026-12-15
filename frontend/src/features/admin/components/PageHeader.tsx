import type { ReactNode } from "react";

interface PageHeaderProps {
  area: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ area, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-[11px] font-bold text-zinc-600 uppercase">Administración / {area}</p>
        <h1 className="text-[28px] leading-tight font-bold md:text-[33px]">{title}</h1>
        {description && <p className="text-[13px] font-medium text-zinc-600">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

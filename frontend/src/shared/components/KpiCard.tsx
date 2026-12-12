interface KpiCardProps {
  title: string;
  value: string;
  detail: string;
}

export function KpiCard({ title, value, detail }: KpiCardProps) {
  return (
    <div className="flex min-h-[132px] flex-col justify-between gap-[7px] rounded-xl border border-zinc-200 bg-white p-[18px]">
      <p className="text-base font-semibold">{title}</p>
      <p className="text-[32px] leading-none font-bold md:text-[34px]">{value}</p>
      <p className="text-[13px] font-medium text-zinc-600">{detail}</p>
    </div>
  );
}

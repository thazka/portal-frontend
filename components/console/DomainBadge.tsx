import { Badge } from "@/components/ui/ui";
import { DOMAIN_STATE, type DomainStatus } from "@/lib/console/sites";

const date = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export function DomainBadge({ status }: { status?: DomainStatus }) {
  if (!status) return <Badge>Belum dicek</Badge>;
  const { label, tone } = DOMAIN_STATE[status.state];
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <Badge tone={tone}>{label}</Badge>
      {status.expiresAt && <span className="text-xs text-slate-500">sampai {date.format(new Date(status.expiresAt))}</span>}
    </span>
  );
}

import * as React from "react";
import {
  IconHistory,
  IconShieldLock,
  IconReceipt,
  IconDatabase,
  IconInfoCircle,
} from "@tabler/icons-react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type AuditLogSummary } from "../data/auditLogData";

interface AuditLogStatsCardsProps {
  summary: AuditLogSummary;
  isLoading?: boolean;
}

export function AuditLogStatsCards({
  summary,
  isLoading,
}: AuditLogStatsCardsProps) {
  const kpis = React.useMemo(() => {
    return [
      {
        label: "Total Aktivitas",
        value: `${summary.totalLogs.toLocaleString("id-ID")} Log`,
        description: "Total aktivitas tercatat",
        tooltip:
          "Jumlah seluruh catatan aktivitas yang tersimpan di audit log.",
        icon: IconHistory,
      },
      {
        label: "Aktivitas Keamanan",
        value: `${summary.securityEvents.toLocaleString("id-ID")} Event`,
        description: "Login & sesi autentikasi",
        tooltip:
          "Jumlah aktivitas terkait login dan sesi autentikasi pengguna.",
        icon: IconShieldLock,
      },
      {
        label: "Aktivitas Transaksi",
        value: `${summary.transactionEvents.toLocaleString("id-ID")} Event`,
        description: "Penjualan, void & kas",
        tooltip:
          "Jumlah aktivitas yang terkait transaksi penjualan, pembatalan, dan kas.",
        icon: IconReceipt,
      },
      {
        label: "Perubahan Data",
        value: `${summary.dataChangeEvents.toLocaleString("id-ID")} Event`,
        description: "Produk, stok & user",
        tooltip: "Jumlah perubahan data produk, stok, dan akun pengguna.",
        icon: IconDatabase,
      },
    ];
  }, [summary]);

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-none dark:*:data-[slot=card]:bg-card">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="@container/card">
              <CardHeader className="min-w-0">
                <CardDescription className="flex min-w-0 items-center gap-2">
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{kpi.label}</span>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <button
                          type="button"
                          aria-label={`Informasi ${kpi.label}`}
                          className="ml-auto inline-flex shrink-0 cursor-help items-center text-muted-foreground/70 transition-colors hover:text-foreground"
                        >
                          <IconInfoCircle className="size-4" />
                        </button>
                      }
                    />
                    <TooltipContent side="top" className="max-w-60 text-pretty">
                      {kpi.tooltip}
                    </TooltipContent>
                  </Tooltip>
                </CardDescription>
                <CardTitle
                  title={isLoading ? undefined : kpi.value}
                  className="truncate text-2xl font-semibold tabular-nums @[250px]/card:text-3xl"
                >
                  {isLoading ? <Skeleton className="h-8 w-36" /> : kpi.value}
                </CardTitle>
              </CardHeader>
              <CardFooter className="min-w-0 items-center gap-2 text-sm text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-5 w-32" />
                ) : (
                  <span title={kpi.description} className="min-w-0 truncate">
                    {kpi.description}
                  </span>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </TooltipProvider>
  );
}

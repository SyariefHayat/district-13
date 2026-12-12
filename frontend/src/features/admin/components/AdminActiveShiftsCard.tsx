import { Link } from "react-router";
import {
  IconAlertCircle,
  IconCash,
  IconClock,
  IconDoorExit,
  IconUsers,
} from "@tabler/icons-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatIDR,
  formatTimeOnly,
  type AdminActiveShift,
} from "../data/adminData";

interface AdminActiveShiftsCardProps {
  shifts: AdminActiveShift[];
  isLoading: boolean;
  onOpenCashMovement: (shift: AdminActiveShift) => void;
  onCloseShift: (shift: AdminActiveShift) => void;
}

export function AdminActiveShiftsCard({
  shifts,
  isLoading,
  onOpenCashMovement,
  onCloseShift,
}: AdminActiveShiftsCardProps) {
  return (
    <section className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <IconUsers className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">
              Supervisi Kasir &amp; Shift Berjalan
            </h2>
            <p className="text-xs text-muted-foreground">
              Monitor laci kasir, penjualan tunai, dan penutupan shift
            </p>
          </div>
        </div>
        <Link
          to="/dashboard/shifts"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "text-sm",
          })}
        >
          Laporan Semua Shift
        </Link>
      </header>

      {isLoading ? (
        <div className="space-y-3 p-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-5 flex-1" />
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </div>
      ) : shifts.length === 0 ? (
        <div className="flex flex-col items-center justify-center border-dashed py-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconAlertCircle className="size-6" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-foreground">
            Tidak Ada Shift Kasir Aktif
          </h3>
          <p className="mt-1 max-w-sm px-4 text-xs text-muted-foreground">
            Saat ini belum ada kasir yang membuka register shift. Kasir dapat
            membuka shift dari halaman kasir.
          </p>
          <Link
            to="/dashboard/schedules"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "mt-4 text-xs",
            })}
          >
            Lihat Jadwal Kerja Hari Ini
          </Link>
        </div>
      ) : (
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              <TableHead>Kasir</TableHead>
              <TableHead>Mulai Shift</TableHead>
              <TableHead className="text-right">Transaksi</TableHead>
              <TableHead className="text-right">Modal Awal</TableHead>
              <TableHead className="text-right">Penjualan Tunai</TableHead>
              <TableHead className="text-right">Kas Masuk / Keluar</TableHead>
              <TableHead className="text-right">Perkiraan Kas Laci</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shifts.map((shift) => (
              <TableRow key={shift.id}>
                <TableCell>
                  <div className="flex min-w-36 items-center gap-2.5">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {shift.cashierName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {shift.cashierName}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        Aktif
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <IconClock className="size-3.5" />
                    {formatTimeOnly(shift.openedAt)}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  {shift.transactionCount}
                </TableCell>
                <TableCell className="text-right">
                  {formatIDR(shift.openingCash)}
                </TableCell>
                <TableCell className="text-right">
                  {formatIDR(shift.cashSales)}
                </TableCell>
                <TableCell className="text-right">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    +{formatIDR(shift.cashIn)}
                  </span>
                  <span className="px-1 text-muted-foreground">/</span>
                  <span className="text-rose-600 dark:text-rose-400">
                    −{formatIDR(shift.cashOut)}
                  </span>
                </TableCell>
                <TableCell className="text-right font-semibold text-primary">
                  {formatIDR(shift.expectedCash)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenCashMovement(shift)}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <IconCash className="size-3.5 text-blue-500" />
                      Kas Operasional
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onCloseShift(shift)}
                      className="h-8 gap-1.5 whitespace-nowrap text-xs text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                    >
                      <IconDoorExit className="size-3.5" />
                      Tutup Shift
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

import {
  IconCurrencyDollar,
  IconTruck,
  IconStack2,
  IconReceiptTax,
} from "@tabler/icons-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

interface ProductDetailStatsProps {
  price: string;
  ordersCount: string;
  availableStock: string;
  warehouseStock: string;
  displayStock: string;
  totalRevenue: string;
}

/** 2x2 KPI stat cards for ProductDetailPage. */
export function ProductDetailStats({
  price,
  ordersCount,
  availableStock,
  warehouseStock,
  displayStock,
  totalRevenue,
}: ProductDetailStatsProps) {
  const statCards = [
    {
      label: "Harga Jual",
      value: price,
      icon: IconCurrencyDollar,
      footer: "Katalog aktif",
    },
    {
      label: "Total Terjual",
      value: `${ordersCount} pcs`,
      icon: IconTruck,
      footer: "Transaksi selesai",
    },
    {
      label: "Stok Total",
      value: `${availableStock} pcs`,
      icon: IconStack2,
      footer: (
        <span className="flex items-center gap-3">
          <span>Gudang {warehouseStock}</span>
          <span>Display {displayStock}</span>
        </span>
      ),
    },
    {
      label: "Total Omzet",
      value: totalRevenue,
      icon: IconReceiptTax,
      footer: "Gross product sales",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5">
      {statCards.map((stat) => {
        const IconComp = stat.icon;
        return (
          <Card key={stat.label} className="bg-card border-border shadow-xs">
            <CardHeader className="pb-1.5">
              <div className="flex items-center justify-between">
                <CardDescription className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardDescription>
                <div className="size-6 rounded-md bg-muted flex items-center justify-center text-foreground">
                  <IconComp className="size-3.5" />
                </div>
              </div>
              <CardTitle className="text-lg font-bold tracking-tight pt-0.5 text-foreground">
                {stat.value}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-muted-foreground">
              {stat.footer}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

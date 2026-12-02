import * as React from "react";
import {
  IconCurrencyDollar,
  IconTruck,
  IconStack2,
  IconReceiptTax,
  IconSparkles,
  IconBuildingWarehouse,
  IconCash,
  IconAdjustmentsHorizontal,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatIDR, getPresetImageForCategory } from "../data/productData";
import {
  stripSvgRectBackground,
  type ProductDetailAddon,
  type ProductDetailData,
  type ProductDetailVariant,
} from "../hooks/useProductDetail";

export type { ProductDetailAddon, ProductDetailVariant, ProductDetailData };

export interface ProductDetailProps {
  product?: ProductDetailData;
  className?: string;
}

/** Pure presentational detail view for a single product. */
export function ProductDetail({ product, className }: ProductDetailProps) {
  const name = product?.name ?? "Produk";
  const category = product?.category ?? "General";
  const subCategory = product?.subCategory ?? "";

  const rawPrice =
    typeof product?.price === "number"
      ? formatIDR(product.price)
      : (product?.price ?? "Rp 0");

  const costPrice =
    typeof product?.costPrice === "number"
      ? formatIDR(product.costPrice)
      : product?.costPrice;

  const ordersCount =
    product?.ordersCount !== undefined ? String(product.ordersCount) : "0";

  const availableStock =
    product?.availableStock !== undefined
      ? String(product.availableStock)
      : "0";

  const warehouseStock = product?.warehouseStock ?? "0";
  const displayStock = product?.displayStock ?? "0";

  const totalRevenue =
    typeof product?.totalRevenue === "number"
      ? formatIDR(product.totalRevenue)
      : (product?.totalRevenue ?? "Rp 0");

  const description =
    product?.description ||
    `Produk katalog ${category}${
      subCategory ? ` (${subCategory})` : ""
    } dengan mutu standar toko, siap dijual di kasir dan terhubung dengan sistem inventaris realtime.`;

  const addons = product?.addons ?? [];
  const variants = product?.variants ?? [];

  const imageSrc = React.useMemo(() => {
    const raw = product?.image || getPresetImageForCategory(category);
    return stripSvgRectBackground(raw);
  }, [product?.image, category]);

  const [imgError, setImgError] = React.useState(false);

  const statCards = [
    {
      label: "Harga Jual",
      value: rawPrice,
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
    <div className={cn("w-full space-y-6 text-foreground", className)}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sticky Product Image */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 self-start">
          <div className="w-full aspect-square rounded-2xl bg-card border border-border overflow-hidden flex items-center justify-center shadow-xs">
            {imgError ? (
              <div className="flex flex-col items-center justify-center text-muted-foreground gap-2 p-6">
                <IconStack2 className="size-16 stroke-1 text-muted-foreground/60" />
                <span className="text-xs">Foto Produk</span>
              </div>
            ) : (
              <img
                src={imageSrc}
                alt={name}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Right Column: Stats & Detail Cards */}
        <div className="lg:col-span-7 space-y-6">
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-2 gap-3.5">
            {statCards.map((stat) => {
              const IconComp = stat.icon;
              return (
                <Card
                  key={stat.label}
                  className="bg-card border-border shadow-xs"
                >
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

          {/* Detail Produk Card */}
          <Card className="bg-card border-border shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-foreground">
                Detail Produk
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                Spesifikasi dan informasi umum produk
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2.5">
                <span className="block text-sm font-medium text-foreground">
                  Deskripsi Produk
                </span>
                <p className="text-sm text-muted-foreground leading-relaxed bg-muted/40 p-3.5 rounded-xl border border-border">
                  {description}
                </p>
              </div>

              {costPrice && (
                <div className="space-y-2">
                  <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
                    <IconCash className="size-4 text-emerald-500" />
                    <span>Struktur Finansial</span>
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs">
                      <span className="text-muted-foreground">Harga Jual</span>
                      <p className="font-semibold text-foreground font-mono text-sm mt-0.5">
                        {rawPrice}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs">
                      <span className="text-muted-foreground">
                        Harga Modal (Estimasi)
                      </span>
                      <p className="font-semibold text-foreground font-mono text-sm mt-0.5">
                        {costPrice}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pilihan Varian Card */}
          <Card className="bg-card border-border shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <IconAdjustmentsHorizontal className="size-4 text-sky-500" />
                  <span>Pilihan Varian</span>
                </CardTitle>
                <Badge
                  variant="outline"
                  className="text-xs text-muted-foreground border-border"
                >
                  {variants.length} Varian
                </Badge>
              </div>
              <CardDescription className="text-sm text-muted-foreground">
                Pilihan opsi, ukuran, atau penyajian produk
              </CardDescription>
            </CardHeader>
            <CardContent>
              {variants.length === 0 ? (
                <div className="text-sm text-muted-foreground py-3 text-center border border-dashed border-border rounded-xl">
                  Tidak ada varian untuk produk ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {variants.map((v, idx) => (
                    <div
                      key={v.id || idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border text-sm"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-muted-foreground font-normal">
                          {v.option}
                        </span>
                        <span className="text-foreground font-medium">
                          {v.value}
                        </span>
                      </div>
                      {v.price ? (
                        <span className="font-mono text-muted-foreground font-medium">
                          +{formatIDR(v.price)}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rincian Stok & Lokasi Card */}
          <Card className="bg-card border-border shadow-xs">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
                <IconBuildingWarehouse className="size-4 text-muted-foreground" />
                <span>Rincian Stok & Lokasi</span>
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                Pencatatan inventaris multi-lokasi
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border text-sm">
                <span className="text-muted-foreground">
                  Stok Etalase / Kasir
                </span>
                <span className="font-semibold text-foreground font-mono text-sm">
                  {displayStock} pcs
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border text-sm">
                <span className="text-muted-foreground">Stok Gudang</span>
                <span className="font-semibold text-foreground font-mono text-sm">
                  {warehouseStock} pcs
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-muted/70 border border-border text-sm">
                <span className="font-medium text-foreground">
                  Total Stok Keseluruhan
                </span>
                <span className="font-bold text-emerald-500 font-mono text-sm">
                  {availableStock} pcs
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Add-ons Terkait Card */}
          <Card className="bg-card border-border shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <IconSparkles className="size-4 text-amber-500" />
                  <span>Add-ons Terkait</span>
                </CardTitle>
                <Badge
                  variant="outline"
                  className="text-xs text-muted-foreground border-border"
                >
                  {addons.length} Terhubung
                </Badge>
              </div>
              <CardDescription className="text-sm text-muted-foreground">
                Pilihan ekstra dan modifikasi dari database
              </CardDescription>
            </CardHeader>
            <CardContent>
              {addons.length === 0 ? (
                <div className="text-sm text-muted-foreground py-3 text-center border border-dashed border-border rounded-xl">
                  Tidak ada add-on yang dihubungkan ke produk ini.
                </div>
              ) : (
                <div className="space-y-2">
                  {addons.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {addon.name}
                        </span>
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            addon.isActive !== false
                              ? "bg-emerald-500"
                              : "bg-muted-foreground"
                          )}
                        />
                      </div>
                      <span className="font-mono text-muted-foreground">
                        +
                        {typeof addon.price === "number"
                          ? formatIDR(addon.price)
                          : addon.price}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;

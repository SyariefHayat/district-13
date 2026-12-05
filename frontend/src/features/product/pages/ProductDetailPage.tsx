import {
  ProductDetailAddon,
  ProductDetailHeader,
  ProductDetailImage,
  ProductDetailInfo,
  ProductDetailSkeleton,
  ProductDetailStats,
  ProductDetailStock,
  ProductDetailVariant,
} from "../components/detail";

import { Button } from "@/components/ui/button";
import { useProductDetail } from "../hooks/useProductDetail";
import { IconAlertCircle, IconRefresh } from "@tabler/icons-react";
import { useEffect } from "react";
import { useOutletContext } from "react-router";

interface ProductDetailOutletContext {
  setBreadcrumbTitle: (title: string | null) => void;
}

export default function ProductDetailPage() {
  const outletContext = useOutletContext<
    ProductDetailOutletContext | undefined
  >();
  const setBreadcrumbTitle = outletContext?.setBreadcrumbTitle;
  const {
    detailData,
    cachedProduct,
    isLoadingDetail,
    detailError,
    isDeleting,
    refetch,
    handleEdit,
    handleDelete,
    handleBack,
  } = useProductDetail();

  useEffect(() => {
    if (
      !setBreadcrumbTitle ||
      detailError ||
      (isLoadingDetail && !cachedProduct)
    ) {
      return;
    }

    setBreadcrumbTitle(detailData.name ?? cachedProduct?.name ?? null);
    return () => setBreadcrumbTitle(null);
  }, [
    cachedProduct,
    detailData.name,
    detailError,
    isLoadingDetail,
    setBreadcrumbTitle,
  ]);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 flex justify-center">
      <div className="w-full max-w-310 space-y-6">
        {isLoadingDetail && !cachedProduct ? (
          <ProductDetailSkeleton />
        ) : (
          <>
            <ProductDetailHeader
              name={detailData.name}
              seller={detailData.seller}
              publishedDate={detailData.publishedDate}
              sku={detailData.sku}
              isDeleting={isDeleting}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />

            {detailError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-destructive flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <IconAlertCircle className="size-5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">{detailError}</p>
                    <p className="text-xs text-destructive/80 mt-0.5">
                      Pastikan ID produk benar atau kembali ke daftar produk.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void refetch()}
                    className="gap-1.5"
                  >
                    <IconRefresh className="size-4" />
                    <span>Coba Lagi</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleBack}>
                    Kembali
                  </Button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Sticky Product Image */}
              <div className="lg:col-span-5 lg:sticky lg:top-6 self-start">
                <ProductDetailImage
                  name={detailData.name ?? "Produk"}
                  category={detailData.category ?? "General"}
                  image={detailData.image}
                />
              </div>

              {/* Right Column: Stats & Section Cards */}
              <div className="lg:col-span-7 space-y-6">
                <ProductDetailStats
                  price={String(detailData.price ?? "Rp 0")}
                  ordersCount={String(detailData.ordersCount ?? "0")}
                  availableStock={String(detailData.availableStock ?? "0")}
                  warehouseStock={String(detailData.warehouseStock ?? "0")}
                  displayStock={String(detailData.displayStock ?? "0")}
                  totalRevenue={String(detailData.totalRevenue ?? "Rp 0")}
                />
                <ProductDetailInfo
                  description={detailData.description ?? ""}
                  price={String(detailData.price ?? "Rp 0")}
                  costPrice={
                    detailData.costPrice !== undefined
                      ? String(detailData.costPrice)
                      : undefined
                  }
                />
                <ProductDetailVariant variants={detailData.variants ?? []} />
                <ProductDetailStock
                  displayStock={String(detailData.displayStock ?? "0")}
                  warehouseStock={String(detailData.warehouseStock ?? "0")}
                  availableStock={String(detailData.availableStock ?? "0")}
                />
                <ProductDetailAddon addons={detailData.addons ?? []} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

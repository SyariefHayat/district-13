import { IconAlertCircle, IconRefresh } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { ProductDetail } from "../components/ProductDetail";
import { ProductDetailHeader } from "../components/detail/ProductDetailHeader";
import { ProductDetailSkeleton } from "../components/detail/ProductDetailSkeleton";
import { useProductDetail } from "../hooks/useProductDetail";

export default function ProductDetailPage() {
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

            <ProductDetail product={detailData} />
          </>
        )}
      </div>
    </div>
  );
}

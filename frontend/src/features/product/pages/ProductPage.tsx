import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { useProductData } from "../hooks/useProductData";
import { ProductTable } from "../components/ProductTable";
import { ProductHeader } from "../components/ProductHeader";
import { ProductStatsCards } from "../components/ProductStatsCards";

export default function ProductPage() {
  const navigate = useNavigate();
  const {
    products,
    categories,
    isLoading,
    error,
    refetch,
    toggleStatus,
    deleteProduct,
    deleteMultiple,
  } = useProductData();

  const handleExport = () => {
    if (!products.length) {
      toast.add({ title: "Tidak ada produk untuk diekspor" });
      return;
    }
    const json = JSON.stringify(products, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `products-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.add({
      title: `Berhasil mengekspor ${products.length} produk`,
    });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <ProductHeader
        onExport={handleExport}
        syncError={error}
        onSync={() => void refetch()}
      />

      <ProductStatsCards products={products} isLoading={isLoading} />

      <ProductTable
        products={products}
        categories={categories}
        isLoading={isLoading}
        onToggleStatus={toggleStatus}
        onDeleteProduct={deleteProduct}
        onDeleteMultiple={deleteMultiple}
        onViewDetails={(product) =>
          navigate(`/dashboard/products/${product.id}`)
        }
        onEditProduct={(product) =>
          navigate(`/dashboard/products/${product.id}/edit`)
        }
      />
    </div>
  );
}

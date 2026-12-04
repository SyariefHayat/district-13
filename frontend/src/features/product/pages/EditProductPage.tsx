import {
  DetailProduct,
  EditProductHeader,
  EditProductSkeleton,
  ProductAddon,
  ProductCategory,
  ProductImage,
  ProductPrice,
  ProductStatus,
  ProductStock,
  ProductVariant,
} from "../components/form";

import {
  useEditProduct,
  type BackendSubcategory,
} from "../hooks/useEditProduct";

import type { ProductItem } from "../data/productData";
import type { AddProductFormData } from "../schemas/productFormSchema";
import { useEffect } from "react";
import { useOutletContext } from "react-router";

interface EditProductOutletContext {
  setBreadcrumbTitle: (title: string | null) => void;
}

export type { BackendSubcategory };

export interface EditProductPageProps {
  initialValues?: Partial<AddProductFormData>;
  productId?: string;
  onProductUpdated?: (product: ProductItem) => void;
}

export default function EditProductPage({
  initialValues,
  productId,
  onProductUpdated,
}: EditProductPageProps) {
  const outletContext = useOutletContext<
    EditProductOutletContext | undefined
  >();
  const setBreadcrumbTitle = outletContext?.setBreadcrumbTitle;
  const {
    user,
    control,
    errors,
    setValue,
    isSubmitting,
    isLoadingProduct,
    currentName,
    isSaving,
    savingStatus,
    categoriesList,
    subCategories,
    isLoadingSubCategories,
    isDeletingCategory,
    isDeletingSubCategory,
    addons,
    isLoadingAddons,
    currentCategory,
    currentSubCategory,
    currentImages,
    currentStatus,
    currentPrice,
    currentCostPrice,
    currentChargeTax,
    currentWarehouseStock,
    currentDisplayStock,
    currentAddonIds,
    handleBack,
    handleCategoryChange,
    handleAddCategory,
    handleAddSubCategory,
    handleDeleteCategory,
    handleDeleteSubCategory,
    handleToggleAddon,
    handleAddNewAddon,
    submitWithStatus,
  } = useEditProduct({
    initialValues,
    productId,
    onProductUpdated,
  });

  useEffect(() => {
    if (!setBreadcrumbTitle || isLoadingProduct || !currentName.trim()) {
      return;
    }

    setBreadcrumbTitle(currentName);
    return () => setBreadcrumbTitle(null);
  }, [currentName, isLoadingProduct, setBreadcrumbTitle]);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 p-4 md:p-8 flex justify-center">
      {isLoadingProduct ? (
        <EditProductSkeleton />
      ) : (
        <div className="w-full max-w-310 space-y-6">
          <EditProductHeader
            isSubmitting={isSubmitting}
            isSaving={isSaving}
            savingStatus={savingStatus}
            onBack={handleBack}
            onSubmitWithStatus={submitWithStatus}
          />

          {/* 2-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Details, Images, Variants, Addons (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              <DetailProduct control={control} errors={errors} />

              <ProductImage
                images={currentImages}
                onChange={(imgs) =>
                  setValue("images", imgs, { shouldValidate: true })
                }
              />

              <ProductVariant control={control} />

              <ProductAddon
                addons={addons}
                selectedAddonIds={currentAddonIds}
                isLoading={isLoadingAddons}
                onToggleAddon={handleToggleAddon}
                onAddNewAddon={handleAddNewAddon}
              />
            </div>

            {/* RIGHT COLUMN: Pricing, Stock, Status, Categories (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              <ProductPrice
                control={control}
                errors={errors}
                price={currentPrice}
                costPrice={currentCostPrice}
                chargeTax={currentChargeTax}
                disabled={user?.role !== "OWNER"}
              />

              <ProductStock
                control={control}
                errors={errors}
                warehouseStock={currentWarehouseStock}
                displayStock={currentDisplayStock}
              />

              <ProductStatus control={control} currentStatus={currentStatus} />

              <ProductCategory
                control={control}
                categoriesList={categoriesList}
                subCategories={subCategories}
                currentCategory={currentCategory}
                currentSubCategory={currentSubCategory}
                isDeletingCategory={isDeletingCategory}
                isDeletingSubCategory={isDeletingSubCategory}
                isLoadingSubCategories={isLoadingSubCategories}
                onCategoryChange={handleCategoryChange}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
                onAddSubCategory={handleAddSubCategory}
                onDeleteSubCategory={handleDeleteSubCategory}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

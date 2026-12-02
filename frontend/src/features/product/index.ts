export { default as ProductPage } from "./pages/ProductPage";
export { default as AddProductPage } from "./pages/AddProductPage";
export { default as EditProductPage } from "./pages/EditProductPage";
export * from "./pages/EditProductPage";
export { default as ProductDetailPage } from "./pages/ProductDetailPage";
export * from "./components/detail";
export type {
  ProductDetailAddon,
  ProductDetailData,
  ProductDetailVariant,
} from "./hooks/useProductDetail";
export * from "./data/productData";
export * from "./schemas/productFormSchema";
export {
  DetailProduct,
  ProductImage,
  ProductVariant,
  ProductPrice,
  ProductStock,
  ProductStatus,
  ProductCategory as ProductCategoryCard,
} from "./components/form";

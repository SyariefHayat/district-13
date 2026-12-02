import * as React from "react";
import { useParams, useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { useAuth } from "@/context/auth-context";
import { useProductData } from "./useProductData";
import {
  formatIDR,
  getPresetImageForCategory,
  type ProductItem,
} from "../data/productData";

export interface ProductDetailAddon {
  id: string;
  name: string;
  price: string | number;
  isActive?: boolean;
}

export interface ProductDetailVariant {
  id?: string;
  option?: string;
  value?: string;
  price?: number;
}

export interface ProductDetailData {
  id?: string;
  name?: string;
  seller?: string;
  publishedDate?: string;
  sku?: string;
  barcode?: string;
  price?: number | string;
  costPrice?: number | string;
  ordersCount?: number | string;
  availableStock?: number | string;
  warehouseStock?: number | string;
  displayStock?: number | string;
  totalRevenue?: number | string;
  category?: string;
  categoryId?: string;
  subCategory?: string;
  subCategoryId?: string;
  isActive?: boolean;
  isAvailable?: boolean;
  description?: string;
  image?: string;
  variants?: ProductDetailVariant[];
  addons?: ProductDetailAddon[];
}

interface BackendProductDetailResponse {
  id: string;
  name: string;
  sku?: string;
  barcode?: string;
  description?: string;
  images?: string[];
  price: string | number;
  costPrice?: string | number;
  chargeTax?: boolean;
  inStock?: boolean;
  status?: string;
  stock?: number;
  soldCount?: number;
  warehouseStock?: number;
  displayStock?: number;
  updatedAt?: string;
  variants?: ProductDetailVariant[];
  isActive: boolean;
  isAvailable: boolean;
  categoryId: string;
  categoryName: string;
  categoryIsActive?: boolean;
  subCategoryId?: string;
  subCategoryName?: string;
  addons?: ProductDetailAddon[];
}

interface InventoryDashboardResponse {
  data?: Array<{
    id: string;
    productId: string;
    location: "WAREHOUSE" | "DISPLAY";
    stock: number;
    updatedAt: string;
  }>;
  totals?: {
    WAREHOUSE?: number;
    DISPLAY?: number;
  };
}

/** Strips hardcoded 40x40 background rects from legacy SVG data URIs. */
export function stripSvgRectBackground(url: string): string {
  if (!url.startsWith("data:image/svg+xml")) return url;
  return url.replace(
    /%3Crect(?:%20|\s)+width=['"]?40['"]?(?:%20|\s)+height=['"]?40['"]?.*?\/%3E/gi,
    ""
  );
}

function formatDateId(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildDemoProductDetail(
  id: string | undefined,
  username: string | undefined
): ProductDetailData {
  return {
    id: id || "demo-id",
    name: "Caffe Latte",
    seller: username ? `@${username}` : "District 13 Store",
    publishedDate: "20 Oct, 2024",
    sku: "KOP-1001",
    barcode: "899123456789",
    price: formatIDR(28000),
    costPrice: formatIDR(16000),
    ordersCount: "520",
    availableStock: "85",
    warehouseStock: "50",
    displayStock: "35",
    totalRevenue: formatIDR(28000 * 520),
    category: "Coffee",
    subCategory: "Espresso Based",
    isActive: true,
    isAvailable: true,
    image: getPresetImageForCategory("Coffee"),
    description:
      "Minuman kopi susu dengan paduan espresso pilihan dan steamed fresh milk lembut berkualitas premium.",
    variants: [
      {
        id: "var-1",
        option: "Suhu / Penyajian",
        value: "Dingin / Ice",
        price: 2000,
      },
      {
        id: "var-2",
        option: "Porsi / Ukuran",
        value: "Large (16oz)",
        price: 4000,
      },
    ],
    addons: [
      {
        id: "add-1",
        name: "Extra Espresso Shot",
        price: 5000,
        isActive: true,
      },
      {
        id: "add-2",
        name: "Oat Milk Substitute",
        price: 8000,
        isActive: true,
      },
      { id: "add-3", name: "Caramel Syrup", price: 4000, isActive: true },
    ],
  };
}

function buildProductDetail(params: {
  id: string | undefined;
  username: string | undefined;
  backendDetail: BackendProductDetailResponse | null;
  cachedProduct: ProductItem | null | undefined;
  warehouseStockCount: number | null;
  displayStockCount: number | null;
  lastUpdatedDate: string | null;
}): ProductDetailData {
  const {
    id,
    username,
    backendDetail,
    cachedProduct,
    warehouseStockCount,
    displayStockCount,
    lastUpdatedDate,
  } = params;

  if (!backendDetail && !cachedProduct) {
    return buildDemoProductDetail(id, username);
  }

  const name = backendDetail?.name || cachedProduct?.name || "Produk";
  const category =
    backendDetail?.categoryName || cachedProduct?.category || "General";
  const subCategory = backendDetail?.subCategoryName || "";
  const priceNum = Number(backendDetail?.price ?? cachedProduct?.price ?? 0);
  const sku =
    backendDetail?.sku ||
    cachedProduct?.sku ||
    `${category.slice(0, 3).toUpperCase()}-${(id || "").slice(0, 4).toUpperCase()}`;

  const barcode =
    backendDetail?.barcode ||
    `899${(id || "").replace(/\D/g, "").slice(0, 9).padEnd(9, "0")}`;

  const description =
    backendDetail?.description ||
    cachedProduct?.description ||
    `Produk katalog ${category}${
      subCategory ? ` (${subCategory})` : ""
    } dengan pencatatan inventaris otomatis dan kesiapan transaksi di kasir.`;

  const displayStockNum =
    displayStockCount !== null
      ? displayStockCount
      : Number(backendDetail?.displayStock ?? 0);

  const warehouseStockNum =
    warehouseStockCount !== null
      ? warehouseStockCount
      : backendDetail?.warehouseStock !== undefined
        ? Number(backendDetail.warehouseStock)
        : Math.max(0, Number(cachedProduct?.stock ?? 0) - displayStockNum);

  const totalStockNum =
    warehouseStockCount !== null && displayStockCount !== null
      ? warehouseStockNum + displayStockNum
      : backendDetail?.stock !== undefined
        ? Number(backendDetail.stock)
        : Number(cachedProduct?.stock ?? displayStockNum);

  const soldCountNum =
    backendDetail?.soldCount !== undefined
      ? Number(backendDetail.soldCount)
      : Number(cachedProduct?.soldCount ?? 0);

  const totalRevNum = priceNum * soldCountNum;
  const isActive = backendDetail?.isActive ?? cachedProduct?.isActive ?? true;
  const isAvailable =
    backendDetail?.isAvailable ?? cachedProduct?.isAvailable ?? true;

  const costPriceNum =
    backendDetail?.costPrice !== undefined && backendDetail.costPrice !== null
      ? Number(backendDetail.costPrice)
      : Math.round(priceNum * 0.6);

  const rawImage =
    backendDetail?.images && backendDetail.images.length > 0
      ? backendDetail.images[0]
      : cachedProduct?.image || getPresetImageForCategory(category);

  return {
    id: id || "",
    name,
    seller: username ? `@${username}` : "District 13 Store",
    publishedDate: lastUpdatedDate || "Aktif di Katalog",
    sku,
    barcode,
    price: formatIDR(priceNum),
    costPrice: formatIDR(costPriceNum),
    ordersCount: String(soldCountNum),
    availableStock: String(totalStockNum),
    warehouseStock: String(warehouseStockNum),
    displayStock: String(displayStockNum),
    totalRevenue: formatIDR(totalRevNum),
    category,
    categoryId: backendDetail?.categoryId,
    subCategory,
    subCategoryId: backendDetail?.subCategoryId,
    isActive,
    isAvailable,
    image: stripSvgRectBackground(rawImage),
    description,
    variants: backendDetail?.variants || [],
    addons:
      backendDetail?.addons?.map((a) => ({
        id: a.id,
        name: a.name,
        price: a.price,
        isActive: a.isActive,
      })) || [],
  };
}

/** Application logic hook for ProductDetailPage: fetching, stock aggregation, and CRUD navigation. */
export function useProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, authorizedFetch } = useAuth();
  const { products, deleteProduct } = useProductData();

  const [backendDetail, setBackendDetail] =
    React.useState<BackendProductDetailResponse | null>(null);
  const [warehouseStockCount, setWarehouseStockCount] = React.useState<
    number | null
  >(null);
  const [displayStockCount, setDisplayStockCount] = React.useState<
    number | null
  >(null);
  const [lastUpdatedDate, setLastUpdatedDate] = React.useState<string | null>(
    null
  );
  const [isLoadingDetail, setIsLoadingDetail] = React.useState(true);
  const [detailError, setDetailError] = React.useState<string | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const cachedProduct = React.useMemo(() => {
    if (!id || id === "demo") return null;
    return products.find((p) => p.id === id);
  }, [products, id]);

  const fetchSingleProduct = React.useCallback(async () => {
    if (!id || id === "demo") {
      setIsLoadingDetail(false);
      return;
    }

    setIsLoadingDetail(true);
    setDetailError(null);

    try {
      const res = await authorizedFetch(`/products/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Produk tidak ditemukan di database.");
        }
        throw new Error(`Gagal memuat detail produk (${res.status})`);
      }
      const data: BackendProductDetailResponse = await res.json();
      setBackendDetail(data);

      try {
        const invRes = await authorizedFetch(
          `/inventory/dashboard?productId=${id}`
        );
        if (invRes.ok) {
          const invData: InventoryDashboardResponse = await invRes.json();
          if (invData.totals) {
            setWarehouseStockCount(invData.totals.WAREHOUSE ?? 0);
            setDisplayStockCount(invData.totals.DISPLAY ?? 0);
          } else if (Array.isArray(invData.data)) {
            let wh = 0;
            let dp = 0;
            let latestTime = "";
            for (const item of invData.data) {
              if (item.location === "WAREHOUSE") wh += item.stock;
              if (item.location === "DISPLAY") dp += item.stock;
              if (item.updatedAt && item.updatedAt > latestTime) {
                latestTime = item.updatedAt;
              }
            }
            setWarehouseStockCount(wh);
            setDisplayStockCount(dp);
            if (latestTime) {
              setLastUpdatedDate(formatDateId(latestTime));
            }
          }
        } else if (data.updatedAt) {
          setLastUpdatedDate(formatDateId(data.updatedAt));
        }
      } catch {
        if (data.updatedAt) {
          setLastUpdatedDate(formatDateId(data.updatedAt));
        }
      }
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setIsLoadingDetail(false);
    }
  }, [id, authorizedFetch]);

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [id]);

  React.useEffect(() => {
    void fetchSingleProduct();
  }, [fetchSingleProduct]);

  const username = user?.username;
  const detailData = React.useMemo(
    () =>
      buildProductDetail({
        id,
        username,
        backendDetail,
        cachedProduct,
        warehouseStockCount,
        displayStockCount,
        lastUpdatedDate,
      }),
    [
      id,
      username,
      backendDetail,
      cachedProduct,
      warehouseStockCount,
      displayStockCount,
      lastUpdatedDate,
    ]
  );

  const handleDelete = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (isDeleting) return;

    setIsDeleting(true);
    try {
      if (id && id !== "demo") {
        await deleteProduct(id);
        toast.add({
          title: "Produk berhasil dihapus",
          description: `${detailData.name} telah dihapus dari database.`,
        });
        navigate("/dashboard/products");
      } else {
        toast.add({ title: "Produk demo telah dihapus" });
        navigate("/dashboard/products");
      }
    } catch {
      toast.add({
        title: "Gagal menghapus produk",
        description: "Terjadi kesalahan saat menghapus data.",
      });
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    navigate(`/dashboard/products/${id || "demo"}/edit`);
  };

  const handleBack = () => {
    navigate("/dashboard/products");
  };

  return {
    detailData,
    cachedProduct,
    isLoadingDetail,
    detailError,
    isDeleting,
    refetch: fetchSingleProduct,
    handleEdit,
    handleDelete,
    handleBack,
  };
}

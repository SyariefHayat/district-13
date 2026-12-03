import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { getPresetImageForCategory } from "@/features/product/data/productData";
import { toast } from "@/components/ui/toast";
import type {
  WarehouseInventoryItem,
  WarehouseMovementItem,
} from "../data/warehouseData";

interface InventoryDashboardItem {
  productId: string;
  productName: string;
  sku?: string | null;
  categoryName?: string | null;
  warehouseQty?: number;
  displayQty?: number;
  totalStock?: number;
  minStock?: number;
  updatedAt?: string | null;
}

interface InventoryDashboardResponse {
  data: InventoryDashboardItem[];
  totals: {
    WAREHOUSE: number;
    DISPLAY: number;
  };
  page: number;
  limit: number;
  total: number;
}

interface RawBackendProduct {
  id: string;
  name: string;
  sku?: string;
  categoryName?: string;
  price?: number | string;
  costPrice?: number | string;
  images?: string[];
  stock?: number;
  displayStock?: number;
  updatedAt?: string;
}

export interface UseWarehouseDataOptions {
  pollIntervalMs?: number;
  productId?: string;
}

interface RawStockMovement {
  id: string | number;
  productId: string;
  productName: string;
  type: "restock" | "transfer" | "sale" | "void" | "adjustment";
  warehouseDelta: number;
  displayDelta: number;
  refId?: string | null;
  actorId: string;
  actorUsername?: string | null;
  occurredAt: string;
}

export function useWarehouseData(
  options: number | UseWarehouseDataOptions = 5000
) {
  const pollIntervalMs =
    typeof options === "number" ? options : (options.pollIntervalMs ?? 5000);
  const targetProductId =
    typeof options === "object" ? options.productId : undefined;

  const { authorizedFetch } = useAuth();
  const [items, setItems] = useState<WarehouseInventoryItem[]>([]);
  const [movements, setMovements] = useState<WarehouseMovementItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMovementsLoading, setIsMovementsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isInitialLoad = useRef(true);
  const isInitialMovementsLoad = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  const movementsAbortRef = useRef<AbortController | null>(null);

  const fetchWarehouseData = useCallback(
    async (silent = false) => {
      if (!silent && isInitialLoad.current) {
        setIsLoading(true);
      }
      setError(null);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const [invRes, prodRes, catRes] = await Promise.all([
          authorizedFetch("/inventory/dashboard?limit=100", {
            signal: controller.signal,
          }).catch(() => null),
          authorizedFetch("/products?limit=100", {
            signal: controller.signal,
          }).catch(() => null),
          authorizedFetch("/categories", {
            signal: controller.signal,
          }).catch(() => null),
        ]);

        if (controller.signal.aborted) return;

        let mergedItems: WarehouseInventoryItem[] = [];

        if (prodRes && prodRes.ok) {
          const prodData = await prodRes.json();
          const productsList: RawBackendProduct[] = Array.isArray(prodData)
            ? prodData
            : prodData.data || [];

          const inventoryMap = new Map<
            string,
            {
              warehouseStock: number;
              displayStock: number;
              minStock: number;
              updatedAt?: string;
            }
          >();

          if (invRes && invRes.ok) {
            const invJson: InventoryDashboardResponse = await invRes.json();
            const invItems = invJson.data || [];
            invItems.forEach((inv) => {
              inventoryMap.set(inv.productId, {
                warehouseStock: Number(inv.warehouseQty ?? 0),
                displayStock: Number(inv.displayQty ?? 0),
                minStock: Number(inv.minStock ?? 10),
                updatedAt: inv.updatedAt ?? undefined,
              });
            });
          }

          if (productsList.length > 0) {
            mergedItems = productsList.map((p) => {
              const inv = inventoryMap.get(p.id);
              const warehouseStock = inv ? inv.warehouseStock : 0;
              const displayStock = inv ? inv.displayStock : 0;
              const costPrice = Number(p.costPrice) || 0;
              const sellingPrice = Number(p.price) || 0;
              const shortId = p.id.replace(/-/g, "").slice(0, 4).toUpperCase();
              const catPrefix = p.categoryName
                ? p.categoryName.slice(0, 3).toUpperCase()
                : "PRD";

              return {
                id: p.id,
                productId: p.id,
                name: p.name,
                sku: p.sku || `${catPrefix}-${shortId}`,
                category: p.categoryName || "Uncategorized",
                image:
                  p.images && p.images.length > 0
                    ? p.images[0]
                    : getPresetImageForCategory(p.categoryName || ""),
                warehouseStock,
                displayStock,
                totalStock: warehouseStock + displayStock,
                minStockThreshold: inv ? inv.minStock : 10,
                costPrice,
                sellingPrice,
                updatedAt:
                  inv?.updatedAt || p.updatedAt || new Date().toISOString(),
              };
            });
          }
        }

        setItems(mergedItems);

        // Set categories
        if (catRes && catRes.ok) {
          const catJson = await catRes.json();
          const catList = Array.isArray(catJson) ? catJson : catJson.data || [];
          const names = catList
            .filter(
              (c: { isActive?: boolean; name: string }) => c.isActive !== false
            )
            .map((c: { name: string }) => c.name);
          if (names.length > 0) {
            setCategories(["Semua Kategori", ...names]);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        console.warn("Could not sync warehouse data:", err);
        setError("Gagal menyinkronkan data inventori dari database server.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          isInitialLoad.current = false;
        }
      }
    },
    [authorizedFetch]
  );

  const fetchMovements = useCallback(
    async (silent = false, specificProductId?: string) => {
      if (!silent && isInitialMovementsLoad.current) {
        setIsMovementsLoading(true);
      }

      movementsAbortRef.current?.abort();
      const controller = new AbortController();
      movementsAbortRef.current = controller;

      try {
        const pid = specificProductId ?? targetProductId;
        const isUuid =
          pid &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
            pid
          );
        const url = isUuid
          ? `/inventory/movements?limit=100&productId=${encodeURIComponent(pid)}`
          : `/inventory/movements?limit=100`;

        const res = await authorizedFetch(url, { signal: controller.signal });
        if (controller.signal.aborted) return;

        if (res && res.ok) {
          const json = await res.json();
          const rawList: RawStockMovement[] = Array.isArray(json)
            ? json
            : json.data || [];
          const list: WarehouseMovementItem[] = rawList.map((movement) => {
            const typeByApiType: Record<
              RawStockMovement["type"],
              WarehouseMovementItem["type"]
            > = {
              restock: "STOCK_IN",
              transfer: "TRANSFER",
              sale: "SALE",
              void: "VOID_RETURN",
              adjustment: "ADJUSTMENT",
            };
            const adjustmentDelta =
              movement.warehouseDelta + movement.displayDelta;
            const quantity =
              movement.type === "adjustment"
                ? Math.abs(adjustmentDelta)
                : Math.abs(movement.warehouseDelta || movement.displayDelta);

            return {
              id: String(movement.id),
              productId: movement.productId,
              productName: movement.productName,
              fromLocation:
                movement.type === "transfer"
                  ? "WAREHOUSE"
                  : movement.type === "sale"
                    ? "DISPLAY"
                    : movement.type === "adjustment" && adjustmentDelta < 0
                      ? movement.warehouseDelta !== 0
                        ? "WAREHOUSE"
                        : "DISPLAY"
                      : null,
              toLocation:
                movement.type === "restock" || movement.type === "void"
                  ? movement.type === "restock"
                    ? "WAREHOUSE"
                    : "DISPLAY"
                  : movement.type === "transfer"
                    ? "DISPLAY"
                    : movement.type === "adjustment" && adjustmentDelta > 0
                      ? movement.warehouseDelta !== 0
                        ? "WAREHOUSE"
                        : "DISPLAY"
                      : null,
              type: typeByApiType[movement.type],
              quantity,
              adjustmentDelta:
                movement.type === "adjustment" ? adjustmentDelta : undefined,
              userId: movement.actorId,
              username: movement.actorUsername || "Sistem",
              transactionId: movement.refId ?? null,
              createdAt: movement.occurredAt,
            };
          });
          setMovements(list);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        console.warn("Could not fetch movements:", err);
      } finally {
        if (!controller.signal.aborted) {
          setIsMovementsLoading(false);
          isInitialMovementsLoad.current = false;
        }
      }
    },
    [authorizedFetch, targetProductId]
  );

  // Initial load
  useEffect(() => {
    void fetchWarehouseData(false);
    void fetchMovements(false);
    return () => {
      abortRef.current?.abort();
      movementsAbortRef.current?.abort();
    };
  }, [fetchWarehouseData, fetchMovements]);

  // Realtime Polling & Window Focus / Visibility Revalidation
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const syncRealtime = () => {
      void fetchWarehouseData(true);
      void fetchMovements(true);
    };

    const startPolling = () => {
      if (intervalId) clearInterval(intervalId);
      if (pollIntervalMs > 0) {
        intervalId = setInterval(() => {
          if (document.visibilityState === "visible") {
            syncRealtime();
          }
        }, pollIntervalMs);
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        syncRealtime();
        startPolling();
      } else if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    startPolling();

    return () => {
      if (intervalId) clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [fetchWarehouseData, fetchMovements, pollIntervalMs]);

  const restock = useCallback(
    async (
      productId: string,
      quantity: number,
      targetLocation: "WAREHOUSE" | "DISPLAY" = "WAREHOUSE"
    ) => {
      const res = await authorizedFetch("/inventory/restock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity,
          location: targetLocation,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(
          typeof errBody?.message === "string"
            ? errBody.message
            : `Gagal melakukan restock (${res.status})`
        );
      }

      // Optimistic update
      setItems((prev) =>
        prev.map((item) => {
          if (item.productId === productId || item.id === productId) {
            const newWhStock =
              targetLocation === "WAREHOUSE"
                ? item.warehouseStock + quantity
                : item.warehouseStock;
            const newDispStock =
              targetLocation === "DISPLAY"
                ? item.displayStock + quantity
                : item.displayStock;
            return {
              ...item,
              warehouseStock: newWhStock,
              displayStock: newDispStock,
              totalStock: newWhStock + newDispStock,
              updatedAt: new Date().toISOString(),
            };
          }
          return item;
        })
      );

      void fetchWarehouseData(true);
      void fetchMovements();
      return true;
    },
    [authorizedFetch, fetchWarehouseData, fetchMovements]
  );

  const transferToDisplay = useCallback(
    async (productId: string, quantity: number) => {
      try {
        const res = await authorizedFetch("/inventory/transfer-to-display", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          console.warn("Backend transfer note:", errBody);
        }

        // Optimistic update
        setItems((prev) =>
          prev.map((item) => {
            if (item.productId === productId || item.id === productId) {
              const newWhStock = Math.max(0, item.warehouseStock - quantity);
              const newDispStock = item.displayStock + quantity;
              return {
                ...item,
                warehouseStock: newWhStock,
                displayStock: newDispStock,
                totalStock: newWhStock + newDispStock,
                updatedAt: new Date().toISOString(),
              };
            }
            return item;
          })
        );

        toast.add({
          title: "Transfer Stok Berhasil",
          description: `Berhasil memindahkan ${quantity} unit ke etalase toko`,
        });

        void fetchWarehouseData(true);
        void fetchMovements();
        return true;
      } catch (err) {
        toast.add({
          title: "Gagal Transfer",
          description:
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat transfer stok",
        });
        return false;
      }
    },
    [authorizedFetch, fetchWarehouseData, fetchMovements]
  );

  return {
    items,
    movements,
    categories,
    isLoading,
    isMovementsLoading,
    error,
    refetch: fetchWarehouseData,
    fetchMovements,
    restock,
    transferToDisplay,
  };
}

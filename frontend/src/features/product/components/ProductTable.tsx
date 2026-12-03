import {
  IconArrowsSort,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconDots,
  IconDownload,
  IconLayoutColumns,
  IconPackage,
  IconTrash,
} from "@tabler/icons-react";

import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  FlexRender,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type SortingState,
} from "@tanstack/react-table";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { Spinner } from "@/components/ui/spinner";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { formatProductPrice, type ProductItem } from "../data/productData";
import { ProductFilterBar, type FilterItem } from "./ProductFilterBar";

const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});

const columnHelper = createColumnHelper<typeof features, ProductItem>();

function getProductStatus(
  product: ProductItem
): "Active" | "Out of stock" | "Inactive" {
  if (!product.isActive) return "Inactive";
  if (product.stock === 0 || !product.isAvailable) return "Out of stock";
  return "Active";
}

interface ProductTableProps {
  products: ProductItem[];
  categories?: string[];
  isLoading?: boolean;
  onToggleStatus?: (productId: string) => void;
  onEditProduct?: (product: ProductItem) => void;
  onDeleteProduct?: (productId: string) => void | Promise<void>;
  onDeleteMultiple?: (productIds: string[]) => void | Promise<void>;
  onViewDetails?: (product: ProductItem) => void;
  onExport?: (selectedProducts: ProductItem[]) => void;
}

export function ProductTable({
  products,
  categories,
  isLoading,
  onToggleStatus,
  onEditProduct,
  onDeleteProduct,
  onDeleteMultiple,
  onViewDetails,
  onExport,
}: ProductTableProps) {
  const [filters, setFilters] = React.useState<FilterItem[]>([]);

  const handleClearAllFilters = () => {
    setFilters([]);
    setPagination((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    );
  };

  const handleFiltersChange = (newFilters: FilterItem[]) => {
    setFilters(newFilters);
    setPagination((prev) =>
      prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 }
    );
  };

  const filteredProducts = React.useMemo(() => {
    return products.filter((product) => {
      for (const filter of filters) {
        if (!filter.value) continue;

        if (filter.id === "search") {
          const q = filter.value.trim().toLowerCase();
          const matches =
            product.name.toLowerCase().includes(q) ||
            product.sku.toLowerCase().includes(q);
          if (!matches) return false;
        }

        if (filter.id === "status") {
          const status = getProductStatus(product);
          if (status !== filter.value) return false;
        }

        if (filter.id === "category") {
          if (product.category !== filter.value) return false;
        }

        if (filter.id === "price") {
          if (filter.value === "under-50k" && product.price >= 50000)
            return false;
          if (
            filter.value === "50k-150k" &&
            (product.price < 50000 || product.price > 150000)
          ) {
            return false;
          }
          if (filter.value === "over-150k" && product.price <= 150000)
            return false;
        }

        if (filter.id === "stock") {
          if (
            filter.value === "in-stock" &&
            (product.stock <= 0 || !product.isAvailable)
          ) {
            return false;
          }
          if (
            filter.value === "out-of-stock" &&
            product.stock > 0 &&
            product.isAvailable
          ) {
            return false;
          }
          if (
            filter.value === "low-stock" &&
            (product.stock <= 0 || product.stock > 10)
          ) {
            return false;
          }
        }
      }
      return true;
    });
  }, [products, filters]);

  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] =
    React.useState<ColumnVisibilityState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "revenue", desc: true },
  ]);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [isDeletingSelected, setIsDeletingSelected] = React.useState(false);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = React.useState(false);
  const [bulkDeleteCount, setBulkDeleteCount] = React.useState(0);
  const [productToDelete, setProductToDelete] = React.useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deletingProductIds, setDeletingProductIds] = React.useState<
    Set<string>
  >(() => new Set());

  const handleDeleteSingleProduct = React.useCallback(
    async (productId: string, productName: string) => {
      if (deletingProductIds.has(productId)) return;
      setDeletingProductIds((prev) => new Set(prev).add(productId));
      try {
        await toast.promise(Promise.resolve(onDeleteProduct?.(productId)), {
          loading: {
            title: `Menghapus "${productName}"...`,
            description: "Sedang menghapus produk dari database.",
          },
          success: {
            title: `Produk "${productName}" dihapus`,
            description: "Produk telah dihapus dari database.",
          },
          error: (err) => ({
            title: "Gagal menghapus produk",
            description:
              err instanceof Error
                ? err.message
                : "Terjadi kesalahan saat menghapus produk.",
          }),
        });
      } catch {
        // Error toast handled by toast.promise
      } finally {
        setDeletingProductIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
      }
    },
    [deletingProductIds, onDeleteProduct]
  );

  const { user } = useAuth();
  const isOwner = user?.role === "OWNER";

  const columns = React.useMemo(
    () =>
      columnHelper.columns([
        columnHelper.display({
          id: "select",
          header: ({ table }) => (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={table.getIsAllPageRowsSelected()}
                indeterminate={table.getIsSomePageRowsSelected()}
                onCheckedChange={(value) =>
                  table.toggleAllPageRowsSelected(!!value)
                }
                aria-label="Pilih semua"
              />
            </div>
          ),
          cell: ({ row }) => (
            <div className="flex items-center justify-center">
              <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Pilih baris"
              />
            </div>
          ),
          enableSorting: false,
          enableHiding: false,
        }),
        columnHelper.accessor("name", {
          id: "product",
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
              onClick={() => column.toggleSorting()}
            >
              <span>Produk</span>
              <IconArrowsSort className="size-3.5 text-muted-foreground" />
            </Button>
          ),
          cell: ({ row }) => (
            <div className="flex items-center gap-3">
              <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground border border-border/50">
                {row.original.image ? (
                  <img
                    src={row.original.image}
                    alt={row.original.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <IconPackage className="size-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-medium text-foreground truncate">
                  {row.original.name}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {row.original.sku}
                </span>
              </div>
            </div>
          ),
          enableHiding: false,
        }),
        columnHelper.accessor("category", {
          id: "category",
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
              onClick={() => column.toggleSorting()}
            >
              <span>Kategori</span>
              <IconArrowsSort className="size-3.5 text-muted-foreground" />
            </Button>
          ),
          cell: ({ row }) => (
            <span className="text-sm text-foreground">
              {row.original.category}
            </span>
          ),
        }),
        ...(isOwner
          ? [
              columnHelper.accessor("price", {
                id: "price",
                header: ({ column }) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
                    onClick={() => column.toggleSorting()}
                  >
                    <span>Harga</span>
                    <IconArrowsSort className="size-3.5 text-muted-foreground" />
                  </Button>
                ),
                cell: ({ row }) => (
                  <span className="text-sm font-medium text-foreground">
                    {formatProductPrice(row.original.price)}
                  </span>
                ),
              }),
            ]
          : []),
        columnHelper.accessor("soldCount", {
          id: "soldCount",
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
              onClick={() => column.toggleSorting()}
            >
              <span>Terjual</span>
              <IconArrowsSort className="size-3.5 text-muted-foreground" />
            </Button>
          ),
          cell: ({ row }) => (
            <span className="text-sm font-medium text-foreground tabular-nums">
              {(row.original.soldCount ?? 0).toLocaleString("id-ID")}
            </span>
          ),
        }),
        ...(isOwner
          ? [
              columnHelper.accessor((row) => row.price * (row.soldCount || 0), {
                id: "revenue",
                header: ({ column }) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
                    onClick={() => column.toggleSorting()}
                  >
                    <span>Pendapatan</span>
                    <IconArrowsSort className="size-3.5 text-muted-foreground" />
                  </Button>
                ),
                cell: ({ row }) => (
                  <span className="text-sm font-medium text-foreground tabular-nums">
                    {formatProductPrice(
                      row.original.price * (row.original.soldCount || 0)
                    )}
                  </span>
                ),
              }),
            ]
          : []),
        columnHelper.accessor("stock", {
          id: "stock",
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
              onClick={() => column.toggleSorting()}
            >
              <span>Stok</span>
              <IconArrowsSort className="size-3.5 text-muted-foreground" />
            </Button>
          ),
          cell: ({ row }) => (
            <span className="text-sm text-foreground tabular-nums">
              {row.original.stock}
            </span>
          ),
        }),
        columnHelper.accessor((row) => getProductStatus(row), {
          id: "status",
          header: ({ column }) => (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-3 h-8 gap-1 font-medium hover:bg-transparent text-muted-foreground hover:text-foreground"
              onClick={() => column.toggleSorting()}
            >
              <span>Status</span>
              <IconArrowsSort className="size-3.5 text-muted-foreground" />
            </Button>
          ),
          cell: ({ row }) => {
            const status = getProductStatus(row.original);
            if (status === "Active") {
              return (
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium px-2.5 py-0.5 rounded-full text-xs"
                >
                  Aktif
                </Badge>
              );
            }
            if (status === "Out of stock") {
              return (
                <Badge
                  variant="outline"
                  className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium px-2.5 py-0.5 rounded-full text-xs"
                >
                  Stok habis
                </Badge>
              );
            }
            return (
              <Badge
                variant="outline"
                className="border-muted text-muted-foreground font-medium px-2.5 py-0.5 rounded-full text-xs"
              >
                Nonaktif
              </Badge>
            );
          },
        }),
        columnHelper.display({
          id: "actions",
          header: () => null,
          cell: ({ row }) => {
            const isDeletingThisRow = deletingProductIds.has(row.original.id);
            return (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      className="flex size-8 text-muted-foreground data-[state=open]:bg-muted ml-auto"
                      size="icon"
                    >
                      <IconDots className="size-4" />
                      <span className="sr-only">Buka menu aksi</span>
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Aksi Produk
                  </div>
                  <DropdownMenuItem
                    onClick={() => onViewDetails?.(row.original)}
                  >
                    Lihat detail produk
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onEditProduct?.(row.original)}
                  >
                    Ubah data produk
                  </DropdownMenuItem>
                  {onToggleStatus && (
                    <DropdownMenuItem
                      onClick={() => onToggleStatus(row.original.id)}
                    >
                      {row.original.isAvailable
                        ? "Tandai stok habis"
                        : "Tandai stok tersedia"}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => {
                      void navigator.clipboard.writeText(row.original.id);
                      toast.add({ title: "ID produk berhasil disalin" });
                    }}
                  >
                    Salin ID produk
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={isDeletingThisRow}
                    onClick={() => {
                      if (isDeletingThisRow) return;
                      setProductToDelete({
                        id: row.original.id,
                        name: row.original.name,
                      });
                    }}
                  >
                    {isDeletingThisRow ? (
                      <span className="flex items-center gap-2">
                        <Spinner className="size-3.5" />
                        Menghapus...
                      </span>
                    ) : (
                      "Hapus produk"
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
          enableSorting: false,
          enableHiding: false,
        }),
      ]),
    [
      onViewDetails,
      onEditProduct,
      onToggleStatus,
      handleDeleteSingleProduct,
      deletingProductIds,
      isOwner,
    ]
  );

  const table = useTable({
    features,
    data: filteredProducts,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    getRowId: (row) => row.id,
    enableRowSelection: true,
    autoResetPageIndex: false,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
  });

  const pageCount = table.getPageCount();
  React.useEffect(() => {
    if (pageCount > 0 && pagination.pageIndex >= pageCount) {
      setPagination((prev) => ({
        ...prev,
        pageIndex: Math.max(0, pageCount - 1),
      }));
    }
  }, [pageCount, pagination.pageIndex]);

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const selectedCount = selectedRows.length;

  const handleDeleteSelected = async () => {
    if (isDeletingSelected) return;
    const ids = selectedRows.map((r) => r.original.id);
    if (ids.length === 0) return;

    setIsDeletingSelected(true);
    const deletePromise: Promise<void> = onDeleteMultiple
      ? Promise.resolve(onDeleteMultiple(ids))
      : onDeleteProduct
        ? Promise.all(ids.map((id) => onDeleteProduct(id))).then(
            () => undefined
          )
        : Promise.resolve();

    try {
      await toast.promise(deletePromise, {
        loading: {
          title: `Menghapus ${ids.length} produk...`,
          description: "Sedang menghapus produk terpilih dari database.",
        },
        success: {
          title: `${ids.length} produk berhasil dihapus`,
          description: "Produk terpilih telah dihapus dari database.",
        },
        error: (err) => ({
          title: "Gagal menghapus produk",
          description:
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat menghapus produk.",
        }),
      });
      table.resetRowSelection();
    } catch {
      // Error toast handled by toast.promise
    } finally {
      setIsDeletingSelected(false);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleExport = () => {
    const itemsToExport = selectedRows.map((r) => r.original);
    if (onExport) {
      onExport(itemsToExport);
    } else {
      const json = JSON.stringify(itemsToExport, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `products-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.add({
        title: `Berhasil mengekspor ${itemsToExport.length} produk`,
      });
    }
  };

  return (
    <div className="px-4 md:px-6">
      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4 border-b">
          {selectedCount > 0 ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {selectedCount} dipilih
              </span>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={handleExport}
              >
                <IconDownload className="size-4" />
                <span>Ekspor</span>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="gap-1.5 bg-red-500/15 text-red-600 hover:bg-red-500/25 border border-red-500/30 shadow-none dark:bg-red-500/20 dark:text-red-400"
                disabled={isDeletingSelected}
                onClick={() => {
                  setBulkDeleteCount(selectedCount);
                  setIsBulkDeleteOpen(true);
                }}
              >
                {isDeletingSelected ? (
                  <Spinner className="size-4" />
                ) : (
                  <IconTrash className="size-4" />
                )}
                <span>{isDeletingSelected ? "Menghapus..." : "Hapus"}</span>
              </Button>
            </div>
          ) : (
            <ProductFilterBar
              filters={filters}
              onFiltersChange={handleFiltersChange}
              categories={categories}
            />
          )}

          <div className="flex items-center gap-2 ml-auto">
            {selectedCount > 0 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.resetRowSelection()}
              >
                Batal
              </Button>
            ) : (
              filters.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAllFilters}
                >
                  Reset filter
                </Button>
              )
            )}

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <IconLayoutColumns className="size-4" />
                    <span>Kolom</span>
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="w-44">
                {table
                  .getAllColumns()
                  .filter(
                    (column) =>
                      typeof column.accessorFn !== "undefined" &&
                      column.getCanHide()
                  )
                  .map((column) => {
                    const columnLabels: Record<string, string> = {
                      product: "Produk",
                      category: "Kategori",
                      price: "Harga",
                      soldCount: "Terjual",
                      revenue: "Pendapatan",
                      stock: "Stok",
                      status: "Status",
                    };
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {columnLabels[column.id] || column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/40">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      className={
                        header.id === "select"
                          ? "w-10 px-2"
                          : header.id === "actions"
                            ? "w-12 px-2 text-right"
                            : ""
                      }
                    >
                      {header.isPlaceholder ? null : (
                        <FlexRender header={header} />
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <TableRow
                    key={`skeleton-row-${idx}`}
                    className="hover:bg-transparent"
                  >
                    <TableCell className="w-10 px-2">
                      <div className="flex items-center justify-center">
                        <Skeleton className="size-4 rounded" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-lg shrink-0" />
                        <div className="flex flex-col gap-1.5 min-w-0">
                          <Skeleton className="h-4 w-32 sm:w-44" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-12" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-10" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="w-12 px-2 text-right">
                      <Skeleton className="size-8 rounded-md ml-auto" />
                    </TableCell>
                  </TableRow>
                ))
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="hover:bg-muted/30 data-[state=selected]:bg-muted/50"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={
                          cell.column.id === "select"
                            ? "w-10 px-2"
                            : cell.column.id === "actions"
                              ? "w-12 px-2 text-right"
                              : ""
                        }
                      >
                        <FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-28 text-center text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <IconPackage className="size-7 text-muted-foreground/50" />
                      <p className="text-sm font-medium">
                        Produk tidak ditemukan
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Coba ubah pencarian atau atur ulang filter.
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col gap-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between border-t">
          <div className="text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} dari{" "}
            {table.getFilteredRowModel().rows.length} baris dipilih.
          </div>
          <div className="flex items-center gap-4 sm:gap-6 justify-between sm:justify-end">
            <div className="flex items-center gap-2">
              <Label
                htmlFor="rows-per-page"
                className="text-sm font-medium whitespace-nowrap"
              >
                Baris per halaman
              </Label>
              <Select
                value={`${table.state.pagination.pageSize}`}
                onValueChange={(value) => {
                  if (value) table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger size="sm" className="w-18" id="rows-per-page">
                  <SelectValue placeholder={table.state.pagination.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium whitespace-nowrap">
              Halaman {table.state.pagination.pageIndex + 1} dari{" "}
              {table.getPageCount() || 1}
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                variant="outline"
                className="hidden size-8 p-0 sm:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Ke halaman pertama</span>
                <IconChevronsLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="size-8 p-0"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Ke halaman sebelumnya</span>
                <IconChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="size-8 p-0"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Ke halaman berikutnya</span>
                <IconChevronRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 p-0 sm:flex"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Ke halaman terakhir</span>
                <IconChevronsRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog
        open={isBulkDeleteOpen}
        onOpenChange={(open) => {
          if (!open && !isDeletingSelected) setIsBulkDeleteOpen(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {bulkDeleteCount} Produk?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. {bulkDeleteCount} produk yang
              dipilih akan dihapus secara permanen dari database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingSelected}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeletingSelected}
              onClick={() => void handleDeleteSelected()}
              className="gap-1.5 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingSelected && <Spinner className="size-3.5" />}
              <span>{isDeletingSelected ? "Menghapus..." : "Ya, Hapus"}</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!productToDelete}
        onOpenChange={(open) => {
          const isDeletingCurrent = productToDelete
            ? deletingProductIds.has(productToDelete.id)
            : false;
          if (!open && !isDeletingCurrent) setProductToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus produk &ldquo;
              {productToDelete?.name}&rdquo;? Tindakan ini tidak dapat
              dibatalkan dan akan menghapus produk secara permanen dari
              database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={
                productToDelete
                  ? deletingProductIds.has(productToDelete.id)
                  : false
              }
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={
                productToDelete
                  ? deletingProductIds.has(productToDelete.id)
                  : false
              }
              onClick={async () => {
                if (!productToDelete) return;
                if (deletingProductIds.has(productToDelete.id)) return;
                await handleDeleteSingleProduct(
                  productToDelete.id,
                  productToDelete.name
                );
                setProductToDelete(null);
              }}
              className="gap-1.5 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {productToDelete &&
                deletingProductIds.has(productToDelete.id) && (
                  <Spinner className="size-3.5" />
                )}
              <span>
                {productToDelete && deletingProductIds.has(productToDelete.id)
                  ? "Menghapus..."
                  : "Ya, Hapus"}
              </span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

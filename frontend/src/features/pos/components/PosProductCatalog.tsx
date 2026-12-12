import { useMemo, useState } from "react";
import {
  IconSearch,
  IconX,
  IconPlus,
  IconFilter,
  IconAlertTriangle,
} from "@tabler/icons-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatIDR,
  getPresetImageForCategory,
} from "@/features/product/data/productData";
import type { PosProductItem } from "../types/posTypes";

interface PosProductCatalogProps {
  products: PosProductItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartQuantities?: Record<string, number>;
  isLoading: boolean;
  onProductClick: (product: PosProductItem) => void;
}

export function PosProductCatalog({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartQuantities = {},
  isLoading,
  onProductClick,
}: PosProductCatalogProps) {
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const visibleProducts = useMemo(() => {
    if (!onlyAvailable) return products;
    return products.filter((p) => p.isAvailable && p.displayStock > 0);
  }, [products, onlyAvailable]);

  return (
    <div className="flex h-full flex-col gap-3.5 overflow-hidden rounded-xl border bg-card p-4 shadow-xs">
      {/* 1. Top Bar: Category Tabs + Filter Button */}
      <div className="flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          {categories.map((cat) => {
            const isSelected =
              selectedCategory.toLowerCase() === cat.toLowerCase();
            const label = cat === "Semua Kategori" ? "Semua Menu" : cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant={onlyAvailable ? "default" : "outline"}
          size="sm"
          onClick={() => setOnlyAvailable((prev) => !prev)}
          className="h-8 shrink-0 gap-1.5 text-xs"
          title={
            onlyAvailable
              ? "Menampilkan produk tersedia saja"
              : "Filter produk tersedia"
          }
        >
          <IconFilter className="size-3.5" />
          <span>{onlyAvailable ? "Tersedia" : "Filter"}</span>
        </Button>
      </div>

      {/* 2. Search Input + Category Dropdown */}
      <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari menu produk..."
            className="h-9 pl-9 pr-8 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Hapus pencarian"
            >
              <IconX className="size-4" />
            </button>
          )}
        </div>
        <div className="w-full shrink-0 sm:w-48">
          <Select
            value={selectedCategory}
            onValueChange={(value) => value && onSelectCategory(value)}
          >
            <SelectTrigger className="h-9 w-full text-xs">
              <SelectValue placeholder="Semua Kategori" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category} className="text-xs">
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 3. Products Grid */}
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-2.5 rounded-xl border bg-card p-3 animate-pulse"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="size-8 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center p-6 rounded-xl border border-dashed border-border text-muted-foreground">
            <IconAlertTriangle className="size-10 mb-2 opacity-40 text-amber-500" />
            <p className="font-semibold text-sm">Produk Tidak Ditemukan</p>
            <p className="text-xs mt-1 max-w-xs">
              Tidak ada produk yang cocok dengan filter atau kata kunci
              pencarian.
            </p>
            {(searchQuery ||
              selectedCategory !== "Semua Kategori" ||
              onlyAvailable) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onSearchChange("");
                  onSelectCategory("Semua Kategori");
                  setOnlyAvailable(false);
                }}
                className="mt-3 text-xs font-semibold"
              >
                Reset Filter
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-2 sm:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => {
              const isOutOfStock =
                !product.isAvailable || product.displayStock <= 0;
              const qtyInCart = cartQuantities[product.id] || 0;
              const fallbackImg = getPresetImageForCategory(
                product.categoryName
              );
              const displayImg =
                product.images && product.images.length > 0
                  ? product.images[0]
                  : fallbackImg;

              return (
                <div
                  key={product.id}
                  onClick={() => !isOutOfStock && onProductClick(product)}
                  className={`group relative flex flex-col rounded-xl border bg-card p-3 text-left transition-all ${
                    isOutOfStock
                      ? "opacity-55 cursor-not-allowed border-border"
                      : qtyInCart > 0
                        ? "border-primary/70 ring-1 ring-primary/40 cursor-pointer shadow-xs"
                        : "border-border/80 hover:border-primary/40 hover:shadow-sm cursor-pointer"
                  }`}
                >
                  {/* Product Image */}
                  <div className="relative mb-2.5 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-muted/30">
                    <img
                      src={displayImg}
                      alt={product.name}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    {isOutOfStock && (
                      <span className="absolute top-1.5 left-1.5 inline-flex items-center rounded-md bg-destructive px-1.5 py-0.5 text-[10px] font-semibold text-destructive-foreground shadow-xs">
                        Habis
                      </span>
                    )}

                    {qtyInCart > 0 && (
                      <span className="absolute top-1.5 right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground shadow-xs">
                        {qtyInCart}
                      </span>
                    )}
                  </div>

                  {/* Product Title + Price & + Button */}
                  <h3 className="font-semibold text-sm text-foreground truncate">
                    {product.name}
                  </h3>

                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-primary tabular-nums">
                      {formatIDR(product.price)}
                    </span>
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (!isOutOfStock) onProductClick(product);
                      }}
                      aria-label={`Tambah ${product.name}`}
                      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
                    >
                      <IconPlus className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import * as React from "react";
import { IconStack2 } from "@tabler/icons-react";
import { getPresetImageForCategory } from "../../data/productData";
import { stripSvgRectBackground } from "../../hooks/useProductDetail";

interface ProductDetailImageProps {
  name: string;
  category: string;
  image?: string;
}

/** Sticky product image card for ProductDetailPage. */
export function ProductDetailImage({
  name,
  category,
  image,
}: ProductDetailImageProps) {
  const imageSrc = React.useMemo(() => {
    const raw = image || getPresetImageForCategory(category);
    return stripSvgRectBackground(raw);
  }, [image, category]);

  const [imgError, setImgError] = React.useState(false);

  return (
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
  );
}

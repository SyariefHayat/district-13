import * as React from "react";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ProductDetailHeaderProps {
  name?: string;
  seller?: string;
  publishedDate?: string;
  sku?: string;
  isDeleting: boolean;
  onEdit: () => void;
  onDelete: (e?: React.MouseEvent) => void;
}

/** Pure UI header bar for ProductDetailPage with metadata and edit/delete actions. */
export function ProductDetailHeader({
  name,
  seller,
  publishedDate,
  sku,
  isDeleting,
  onEdit,
  onDelete,
}: ProductDetailHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 pb-2">
      <div className="space-y-3">
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          {name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-base">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground">Added By :</span>
            <span className="text-muted-foreground font-normal">
              {seller || "District 13 Store"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground">Published :</span>
            <span className="text-muted-foreground font-normal">
              {publishedDate || "20 Oct, 2024"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground">SKU :</span>
            <span className="font-mono text-muted-foreground uppercase tracking-wide">
              {sku}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button
          type="button"
          variant="default"
          onClick={onEdit}
          className="h-9 px-3.5 rounded-lg gap-2 text-sm font-medium"
        >
          <IconPencil className="size-4" />
          <span>Edit</span>
        </Button>

        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-9 rounded-lg border-border text-muted-foreground hover:text-destructive hover:border-destructive/40"
                title="Hapus produk"
              >
                <IconTrash className="size-4" />
              </Button>
            }
          />
          <AlertDialogContent className="bg-card border-border">
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
              <AlertDialogDescription>
                Apakah Anda yakin ingin menghapus produk &ldquo;{name}&rdquo;?
                Tindakan ini tidak dapat dibatalkan dan akan menghapus data
                terkait di database.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={onDelete}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? (
                  <>
                    <Spinner className="size-3.5 mr-1.5" />
                    Menghapus...
                  </>
                ) : (
                  "Ya, Hapus"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

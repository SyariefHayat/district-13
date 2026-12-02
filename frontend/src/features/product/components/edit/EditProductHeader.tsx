import {
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
} from "@tabler/icons-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface EditProductHeaderProps {
  isSubmitting: boolean;
  isSaving: boolean;
  savingStatus: "draft" | "published" | null;
  onBack: () => void;
  onSubmitWithStatus: (
    status: "draft" | "published",
    keepOnPage?: boolean
  ) => void;
}

/** Pure UI header bar for EditProductPage with back navigation and save/draft split actions. */
export function EditProductHeader({
  isSubmitting,
  isSaving,
  savingStatus,
  onBack,
  onSubmitWithStatus,
}: EditProductHeaderProps) {
  return (
    <div className="flex items-center justify-between pb-2">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onBack}
          title="Kembali ke daftar produk"
        >
          <IconChevronLeft className="size-4" />
        </Button>
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
            Edit Produk
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={isSubmitting || isSaving}
          onClick={onBack}
        >
          Batal
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting || isSaving}
          onClick={() => onSubmitWithStatus("draft")}
          className="gap-2"
        >
          {savingStatus === "draft" && <Spinner className="size-4" />}
          <span>
            {savingStatus === "draft" ? "Menyimpan Draf..." : "Simpan Draf"}
          </span>
        </Button>
        <div className="flex items-center -space-x-px">
          <Button
            type="button"
            variant="default"
            disabled={isSubmitting || isSaving}
            onClick={() => onSubmitWithStatus("published", false)}
            className="rounded-r-none gap-2 pr-3"
          >
            {savingStatus === "published" ? (
              <Spinner className="size-4" />
            ) : (
              <IconCheck className="size-4" />
            )}
            <span>
              {savingStatus === "published"
                ? "Menyimpan..."
                : "Simpan Perubahan"}
            </span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="default"
                  size="icon"
                  disabled={isSubmitting || isSaving}
                  className="rounded-l-none px-2"
                  title="Opsi simpan lainnya"
                >
                  <IconChevronDown className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent
              align="end"
              className="bg-[#18181b] border-zinc-800 text-zinc-200 min-w-42.5"
            >
              <DropdownMenuItem
                onClick={() => onSubmitWithStatus("published", true)}
                className="cursor-pointer gap-2 py-2 text-xs md:text-sm hover:bg-zinc-800"
              >
                <span>Simpan & tetap di halaman</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

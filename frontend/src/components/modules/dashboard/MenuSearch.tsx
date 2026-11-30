import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { SearchIcon } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { dashboardMenu } from "@/constants/dashboard-menu";

export function MenuSearch() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const userRole = user?.role ?? "CASHIER";

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const visibleMenuItems = dashboardMenu
    .filter((item) => !item.roles || item.roles.includes(userRole))
    .map((item) => {
      if ("items" in item) {
        const visibleSub = item.items.filter(
          (sub) => !sub.roles || sub.roles.includes(userRole)
        );
        return { ...item, items: visibleSub };
      }
      return item;
    })
    .filter((item) => !("items" in item) || item.items.length > 0);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label="Cari menu (⌘K)"
        onClick={() => setOpen(true)}
        className="h-9 w-full justify-start gap-2 border-input bg-transparent px-2 font-normal text-neutral-light-500 hover:bg-transparent hover:text-neutral-light-500 focus-visible:border-neutral-light-100 focus-visible:ring-3 focus-visible:ring-neutral-light-100/50 dark:bg-input/30 dark:hover:bg-input/30"
      >
        <SearchIcon className="size-4" />
        <span className="flex-1 text-left">Cari menu...</span>
        <Kbd className="border border-neutral-light-400 bg-neutral-light-200 text-neutral-light-800 dark:border-neutral-dark-700 dark:bg-neutral-dark-900 dark:text-neutral-dark-400">
          ⌘ K
        </Kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Cari menu"
        description="Cari dan buka halaman dashboard"
        className="top-1/2 -translate-y-1/2 ring-neutral-light-400 dark:ring-neutral-dark-700"
      >
        <Command className="bg-neutral-light-100 text-neutral-dark-900 dark:bg-neutral-dark-800 dark:text-neutral-light-100">
          <CommandInput
            placeholder="Ketik nama menu..."
            className="text-neutral-dark-900 placeholder:text-neutral-light-800 dark:text-neutral-light-100 dark:placeholder:text-neutral-dark-400"
          />
          <CommandList>
            <CommandEmpty className="text-neutral-light-800 dark:text-neutral-dark-400">
              Menu tidak ditemukan.
            </CommandEmpty>
            <CommandGroup
              heading="Navigasi"
              className="text-neutral-dark-900 **:[[cmdk-group-heading]]:text-neutral-light-800 dark:text-neutral-light-100 dark:**:[[cmdk-group-heading]]:text-neutral-dark-400"
            >
              {visibleMenuItems.flatMap((item) => {
                const links = "items" in item ? item.items : [item];
                const MenuIcon = item.icon;

                return links.map((link) => (
                  <CommandItem
                    key={link.title}
                    value={link.title}
                    className="data-selected:bg-neutral-light-300 data-selected:text-neutral-dark-900 dark:data-selected:bg-neutral-dark-700 dark:data-selected:text-neutral-light-100"
                    onSelect={() => {
                      navigate(link.url);
                      setOpen(false);
                    }}
                  >
                    <MenuIcon />
                    <span>{link.title}</span>
                  </CommandItem>
                ));
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}

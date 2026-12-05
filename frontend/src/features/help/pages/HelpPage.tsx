import { Link } from "react-router";
import {
  IconArrowRight,
  IconBuildingStore,
  IconCash,
  IconChartBar,
  IconLifebuoy,
  IconPackage,
  IconSettings,
  IconUsers,
} from "@tabler/icons-react";
import { useAuth } from "@/context/auth-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const helpTabClassName =
  "h-9 w-full flex-none justify-start gap-2 rounded-md px-3 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground dark:data-active:border-transparent dark:data-active:bg-sidebar-accent dark:data-active:text-sidebar-accent-foreground";

const helpSections = [
  {
    value: "general",
    title: "Panduan Umum",
    icon: IconLifebuoy,
    description: "Kenali navigasi dan fitur utama aplikasi District 13.",
    tips: [
      "Gunakan menu di sisi kiri untuk membuka halaman sesuai kebutuhan.",
      "Menu yang tersedia menyesuaikan peran akun Anda.",
      "Jika data belum tampil, gunakan tombol sinkronisasi pada halaman terkait.",
    ],
    links: [
      { title: "Ringkasan", to: "/dashboard", icon: IconBuildingStore },
      { title: "Pengaturan", to: "/dashboard/settings", icon: IconSettings },
    ],
  },
  {
    value: "sales",
    title: "Kasir & Transaksi",
    icon: IconCash,
    description: "Bantuan untuk memproses penjualan dan melihat transaksi.",
    tips: [
      "Buka halaman POS untuk membuat transaksi penjualan.",
      "Pilih produk dan metode pembayaran sebelum menyelesaikan transaksi.",
      "Riwayat transaksi dapat dibuka dari menu Penjualan.",
    ],
    links: [
      { title: "Buka POS", to: "/dashboard/pos", icon: IconCash },
      {
        title: "Riwayat Penjualan",
        to: "/dashboard/transactions",
        icon: IconChartBar,
      },
    ],
  },
  {
    value: "inventory",
    title: "Produk & Stok",
    icon: IconPackage,
    description: "Kelola katalog produk, add-on, dan persediaan toko.",
    tips: [
      "Informasi produk dan kategori dikelola dari halaman Produk.",
      "Gunakan halaman Inventori & Stok untuk melihat jumlah stok gudang dan etalase.",
      "Riwayat Perpindahan menampilkan perubahan stok yang tercatat.",
    ],
    links: [
      { title: "Produk", to: "/dashboard/products", icon: IconPackage },
      {
        title: "Inventori & Stok",
        to: "/dashboard/stocks",
        icon: IconBuildingStore,
      },
    ],
  },
  {
    value: "team",
    title: "Karyawan & Jadwal",
    icon: IconUsers,
    description: "Kelola akun karyawan dan jadwal shift.",
    tips: [
      "Setiap karyawan sebaiknya menggunakan akun masing-masing.",
      "Atur jadwal shift agar penugasan karyawan tercatat dengan jelas.",
      "Akses untuk mengelola akun dan jadwal mengikuti peran pengguna.",
    ],
    links: [
      { title: "Karyawan", to: "/dashboard/users", icon: IconUsers },
      { title: "Jadwal Shift", to: "/dashboard/schedules", icon: IconChartBar },
    ],
  },
  {
    value: "reports",
    title: "Laporan & Pengaturan",
    icon: IconChartBar,
    description: "Temukan laporan operasional dan konfigurasi toko.",
    tips: [
      "Halaman laporan menyediakan ringkasan aktivitas sesuai akses akun.",
      "Pengaturan toko mencakup profil toko, pajak, perangkat, dan antrean.",
      "Untuk perubahan yang tidak tersedia pada akun Anda, hubungi pemilik toko.",
    ],
    links: [
      {
        title: "Laporan Penjualan",
        to: "/dashboard/reports",
        icon: IconChartBar,
      },
      { title: "Pengaturan", to: "/dashboard/settings", icon: IconSettings },
      { title: "Ringkasan", to: "/dashboard", icon: IconBuildingStore },
    ],
  },
] as const;

export default function HelpPage() {
  const { user } = useAuth();
  const isCashier = user?.role === "CASHIER";
  const canManageCatalog = user?.role === "OWNER" || user?.role === "ADMIN";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-4 sm:py-6">
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:items-start sm:justify-between md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            Pusat Bantuan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
            Temukan panduan singkat untuk menggunakan fitur aplikasi.
          </p>
        </div>
      </div>

      <Tabs
        defaultValue="general"
        orientation="vertical"
        className="mx-4 grid w-auto grid-cols-1 items-start gap-6 md:mx-6 md:grid-cols-[12rem_minmax(0,1fr)]"
      >
        <TabsList className="h-fit w-full items-stretch gap-1 bg-transparent p-0 md:flex md:flex-col">
          {helpSections.map((section) => (
            <TabsTrigger
              key={section.value}
              value={section.value}
              className={helpTabClassName}
            >
              <section.icon className="size-4" />
              <span>{section.title}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {helpSections.map((section) => {
          const links = section.links.filter((item) => {
            if (item.to === "/dashboard/pos") return isCashier;
            if (
              item.to === "/dashboard/products" ||
              item.to === "/dashboard/stocks" ||
              item.to === "/dashboard/users" ||
              item.to === "/dashboard/settings" ||
              item.to === "/dashboard/reports"
            ) {
              return canManageCatalog;
            }
            return true;
          });

          return (
            <TabsContent
              key={section.value}
              value={section.value}
              className="mt-0 min-w-0"
            >
              <Card className="overflow-hidden rounded-xl">
                <CardHeader className="border-b">
                  <CardTitle>{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-4 sm:p-5">
                  <section>
                    <h2 className="mb-3 text-sm font-semibold">
                      Yang perlu diketahui
                    </h2>
                    <ul className="space-y-3">
                      {section.tips.map((tip) => (
                        <li
                          key={tip}
                          className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground"
                        >
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="border-t pt-4">
                    <h2 className="mb-3 text-sm font-semibold">Akses cepat</h2>
                    {links.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {links.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="group flex items-center gap-3 rounded-lg border p-3 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          >
                            <item.icon className="size-4 shrink-0 text-muted-foreground group-hover:text-sidebar-accent-foreground" />
                            <span className="flex-1 font-medium">
                              {item.title}
                            </span>
                            <IconArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-sidebar-accent-foreground" />
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Fitur ini tidak tersedia untuk peran akun Anda.
                      </p>
                    )}
                  </section>

                  <p className="border-t pt-4 text-xs leading-relaxed text-muted-foreground">
                    Masih memerlukan bantuan? Hubungi pemilik toko atau
                    administrator Anda.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

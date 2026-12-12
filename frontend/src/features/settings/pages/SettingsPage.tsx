import * as React from "react";
import { Link } from "react-router";
import {
  IconBuildingStore,
  IconDeviceTablet,
  IconNumber,
  IconPlus,
  IconRefresh,
  IconCheck,
  IconX,
  IconBluetooth,
  IconPrinter,
  IconUser,
} from "@tabler/icons-react";
import { useAuth } from "@/context/auth-context";
import {
  useBluetoothPrinter,
  DEFAULT_RECEIPT_FIELDS,
  DEFAULT_RECEIPT_LABELS,
  RECEIPT_DISPLAY_FIELDS,
  type ReceiptField,
  type ReceiptLabels,
  saveCachedStoreConfig,
} from "@/lib/escpos-printer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

interface StoreSettings {
  storeName: string;
  storeAddress: string;
  receiptFooter: string;
  receiptFields: ReceiptField[];
  receiptLabels: ReceiptLabels;
  taxMode: "none" | "exclusive" | "inclusive";
  taxRate: number;
  defaultMinStock: number;
}

interface DeviceItem {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
  lastSeenAt?: string | null;
  createdAt?: string;
}

const settingsTabClassName =
  "h-9 w-full flex-none justify-start gap-2 rounded-md px-3 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground dark:data-active:border-transparent dark:data-active:bg-sidebar-accent dark:data-active:text-sidebar-accent-foreground";

function PreviewReceiptLine({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-2">
      {label.trim() && <span>{label}</span>}
      <span className={label.trim() ? "text-right" : "ml-auto text-right"}>
        {value}
      </span>
    </div>
  );
}

export default function SettingsPage() {
  const { user, authorizedFetch, updateUsername } = useAuth();
  const isOwner = user?.role === "OWNER";
  const [previewPaymentMethod, setPreviewPaymentMethod] = React.useState<
    "CASH" | "QRIS"
  >("CASH");

  const [isLoadingSettings, setIsLoadingSettings] = React.useState(true);
  const [isSavingSettings, setIsSavingSettings] = React.useState(false);
  const [settings, setSettings] = React.useState<StoreSettings>({
    storeName: "District 13 Coffee & Eatery",
    storeAddress: "Jl. Industri No. 13",
    receiptFooter: "Terima kasih atas kunjungan Anda!",
    receiptFields: DEFAULT_RECEIPT_FIELDS,
    receiptLabels: DEFAULT_RECEIPT_LABELS,
    taxMode: "none",
    taxRate: 11,
    defaultMinStock: 5,
  });

  // Devices state
  const [devices, setDevices] = React.useState<DeviceItem[]>([]);
  const [isLoadingDevices, setIsLoadingDevices] = React.useState(true);
  const [addDeviceOpen, setAddDeviceOpen] = React.useState(false);
  const [newDeviceCode, setNewDeviceCode] = React.useState("");
  const [newDeviceName, setNewDeviceName] = React.useState("");
  const [isSubmittingDevice, setIsSubmittingDevice] = React.useState(false);

  // Queue state
  const [isResettingQueue, setIsResettingQueue] = React.useState(false);

  // User profile state
  const [profileUserId, setProfileUserId] = React.useState<string | null>(null);
  const [profileUsername, setProfileUsername] = React.useState(
    user?.username ?? ""
  );
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isChangingPassword, setIsChangingPassword] = React.useState(false);

  // Bluetooth Printer Driver
  const {
    isSupported: isBtSupported,
    status: btStatus,
    deviceName: btDeviceName,
    isPrinting: isBtPrinting,
    connect: connectBluetooth,
    disconnect: disconnectBluetooth,
    printReceipt: printBtReceipt,
  } = useBluetoothPrinter();

  const handleTestPrint = async () => {
    try {
      if (!isBtSupported) {
        toast.add({
          title: "Web Bluetooth Tidak Didukung",
          description:
            "Browser ini tidak mendukung Web Bluetooth API. Gunakan Chrome via HTTPS.",
          type: "warning",
        });
        return;
      }

      if (btStatus !== "connected") {
        const res = await connectBluetooth();
        if (!res.success) {
          toast.add({
            title: "Koneksi Gagal",
            description: res.error || "Gagal menyambungkan ke printer.",
            type: "warning",
          });
          return;
        }
      }

      const res = await printBtReceipt({
        storeName: settings.storeName,
        storeAddress: settings.storeAddress,
        receiptFooter: settings.receiptFooter,
        transactionNumber: "TRX-TEST-PRINT",
        date: new Date(),
        cashierName: user?.username || "Admin",
        paymentMethod: "CASH",
        items: [
          {
            name: "Uji Coba Cetak ESC/POS",
            quantity: 1,
            unitPrice: 15000,
            subtotalPrice: 15000,
            notes: "Koneksi Web Bluetooth Berhasil!",
          },
        ],
        subtotalAmount: 15000,
        totalAmount: 15000,
        paidAmount: 15000,
        changeAmount: 0,
      });

      if (res.success) {
        toast.add({
          title: "Uji Cetak Berhasil",
          description: "Struk uji coba telah dicetak oleh printer thermal.",
          type: "success",
        });
      } else {
        toast.add({
          title: "Uji Cetak Gagal",
          description: res.error || "Gagal mengirim data cetak ke printer.",
          type: "warning",
        });
      }
    } catch (err: any) {
      toast.add({
        title: "Kendala Uji Cetak",
        description: err.message || "Terjadi kesalahan saat mencetak.",
        type: "error",
      });
    }
  };

  // Fetch settings & devices
  const loadSettings = React.useCallback(async () => {
    try {
      setIsLoadingSettings(true);
      const res = await authorizedFetch("/settings");
      if (res.ok) {
        const data = (await res.json()) as Partial<StoreSettings>;
        saveCachedStoreConfig({
          storeName: data.storeName,
          storeAddress: data.storeAddress,
          receiptFooter: data.receiptFooter,
          receiptFields: data.receiptFields,
          receiptLabels: data.receiptLabels,
        });
        setSettings((prev) => ({
          ...prev,
          storeName: data.storeName ?? prev.storeName,
          storeAddress: data.storeAddress ?? prev.storeAddress,
          receiptFooter: data.receiptFooter ?? prev.receiptFooter,
          receiptFields: data.receiptFields ?? prev.receiptFields,
          receiptLabels: {
            ...prev.receiptLabels,
            ...(data.receiptLabels ?? {}),
          },
          taxMode: data.taxMode ?? prev.taxMode,
          taxRate: data.taxRate ?? prev.taxRate,
          defaultMinStock: data.defaultMinStock ?? prev.defaultMinStock,
        }));
      }
    } catch {
      // Keep default values
    } finally {
      setIsLoadingSettings(false);
    }
  }, [authorizedFetch]);

  const loadDevices = React.useCallback(async () => {
    try {
      setIsLoadingDevices(true);
      const res = await authorizedFetch("/devices");
      if (res.ok) {
        const data = (await res.json()) as DeviceItem[];
        setDevices(Array.isArray(data) ? data : []);
      }
    } catch {
      // Fallback
    } finally {
      setIsLoadingDevices(false);
    }
  }, [authorizedFetch]);

  const loadProfile = React.useCallback(async () => {
    try {
      const res = await authorizedFetch("/auth/me");
      if (res.ok) {
        const data = (await res.json()) as { id?: string; username?: string };
        if (data.id) setProfileUserId(data.id);
        if (data.username) setProfileUsername(data.username);
      }
    } catch {
      // Keep fallback from auth context
    }
  }, [authorizedFetch]);

  React.useEffect(() => {
    void loadSettings();
    void loadDevices();
    void loadProfile();
  }, [loadSettings, loadDevices, loadProfile]);

  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = profileUsername.trim();
    if (trimmed.length < 3) {
      toast.add({
        title: "Username Terlalu Pendek",
        description: "Username minimal harus 3 karakter.",
        type: "warning",
      });
      return;
    }
    if (!profileUserId) {
      toast.add({
        title: "Profil Belum Siap",
        description: "Gagal memuat ID pengguna. Muat ulang halaman.",
        type: "error",
      });
      return;
    }

    try {
      setIsSavingProfile(true);
      const res = await authorizedFetch(`/users/${profileUserId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmed }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(
          err?.message || `Gagal memperbarui username (${res.status})`
        );
      }

      updateUsername(trimmed);
      toast.add({
        title: "Username Diperbarui",
        description: `Username berhasil diubah menjadi "${trimmed}".`,
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Gagal Memperbarui Profil",
        description:
          err instanceof Error ? err.message : "Terjadi kesalahan sistem.",
        type: "error",
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.add({
        title: "Kata Sandi Diperlukan",
        description: "Masukkan kata sandi saat ini.",
        type: "warning",
      });
      return;
    }
    if (newPassword.length < 8) {
      toast.add({
        title: "Kata Sandi Terlalu Pendek",
        description: "Kata sandi baru minimal harus 8 karakter.",
        type: "warning",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.add({
        title: "Konfirmasi Tidak Cocok",
        description: "Konfirmasi kata sandi baru tidak sesuai.",
        type: "warning",
      });
      return;
    }

    try {
      setIsChangingPassword(true);
      const res = await authorizedFetch("/users/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(
          err?.message || `Gagal mengubah kata sandi (${res.status})`
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.add({
        title: "Kata Sandi Diperbarui",
        description: "Kata sandi akun Anda berhasil diubah.",
        type: "success",
      });
    } catch (err) {
      toast.add({
        title: "Gagal Mengubah Kata Sandi",
        description:
          err instanceof Error ? err.message : "Terjadi kesalahan sistem.",
        type: "error",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) {
      toast.add({
        title: "Akses Ditolak",
        description: "Hanya Pemilik yang dapat mengubah pengaturan toko.",
        type: "error",
      });
      return;
    }

    try {
      setIsSavingSettings(true);
      const res = await authorizedFetch("/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(body?.message)
            ? body.message.join(", ")
            : body?.message || "Gagal menyimpan pengaturan"
        );
      }

      saveCachedStoreConfig({
        storeName: settings.storeName,
        storeAddress: settings.storeAddress,
        receiptFooter: settings.receiptFooter,
        receiptFields: settings.receiptFields,
        receiptLabels: settings.receiptLabels,
      });

      toast.add({
        title: "Pengaturan berhasil disimpan",
        description: "Data konfigurasi toko telah diperbarui.",
      });
    } catch (err) {
      toast.add({
        title: "Gagal menyimpan",
        description: err instanceof Error ? err.message : "Terjadi kesalahan",
        type: "error",
      });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleResetQueue = async () => {
    if (!isOwner) {
      toast.add({
        title: "Akses Ditolak",
        description: "Hanya Pemilik yang dapat mereset antrean.",
        type: "error",
      });
      return;
    }

    try {
      setIsResettingQueue(true);
      const res = await authorizedFetch("/settings/queue-counter/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!res.ok) throw new Error("Gagal mereset nomor antrean");

      toast.add({
        title: "Nomor antrean berhasil direset",
        description: "Nomor antrean hari ini telah dikembalikan ke awal (0).",
      });
    } catch (err) {
      toast.add({
        title: "Gagal reset",
        description: err instanceof Error ? err.message : "Terjadi kesalahan",
        type: "error",
      });
    } finally {
      setIsResettingQueue(false);
    }
  };

  const handleCreateDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceCode.trim() || !newDeviceName.trim()) return;

    try {
      setIsSubmittingDevice(true);
      const res = await authorizedFetch("/devices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newDeviceCode.trim(),
          name: newDeviceName.trim(),
          isActive: true,
        }),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          message?: string | string[];
        } | null;
        throw new Error(
          Array.isArray(body?.message)
            ? body.message.join(", ")
            : body?.message || "Gagal mendaftarkan perangkat"
        );
      }

      toast.add({
        title: "Perangkat terdaftar",
        description: `Perangkat ${newDeviceName} (${newDeviceCode}) siap digunakan.`,
      });

      setAddDeviceOpen(false);
      setNewDeviceCode("");
      setNewDeviceName("");
      void loadDevices();
    } catch (err) {
      toast.add({
        title: "Pendaftaran gagal",
        description: err instanceof Error ? err.message : "Terjadi kesalahan",
        type: "error",
      });
    } finally {
      setIsSubmittingDevice(false);
    }
  };

  const handleToggleDevice = async (device: DeviceItem) => {
    try {
      const res = await authorizedFetch(`/devices/${device.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !device.isActive }),
      });

      if (!res.ok) throw new Error("Gagal mengubah status perangkat");

      setDevices((prev) =>
        prev.map((d) =>
          d.id === device.id ? { ...d, isActive: !d.isActive } : d
        )
      );

      toast.add({
        title: "Status perangkat diperbarui",
        description: `${device.name} sekarang ${!device.isActive ? "Aktif" : "Nonaktif"}.`,
      });
    } catch (err) {
      toast.add({
        title: "Gagal",
        description: err instanceof Error ? err.message : "Terjadi kesalahan",
        type: "error",
      });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-4 sm:py-6">
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:items-start sm:justify-between md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            Pengaturan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
            Kelola profil toko, perangkat kasir, dan preferensi operasional.
          </p>
        </div>
      </div>

      <div className="mx-4 flex flex-col gap-6 md:mx-6">
        <Tabs
          key={isOwner ? "owner" : "admin"}
          defaultValue={isOwner ? "store" : "devices"}
          orientation="vertical"
          className="grid w-full grid-cols-1 items-start gap-6 md:grid-cols-[12rem_minmax(0,1fr)]"
        >
          <TabsList className="h-fit w-full items-stretch gap-1 bg-transparent p-0 md:flex md:flex-col">
            {isOwner && (
              <>
                <TabsTrigger value="store" className={settingsTabClassName}>
                  <IconBuildingStore className="size-4" />
                  <span>Profil Toko</span>
                </TabsTrigger>
                <TabsTrigger value="receipt" className={settingsTabClassName}>
                  <IconPrinter className="size-4" />
                  <span>Struk</span>
                </TabsTrigger>
              </>
            )}
            <TabsTrigger value="devices" className={settingsTabClassName}>
              <IconDeviceTablet className="size-4" />
              <span>Perangkat</span>
            </TabsTrigger>
            {isOwner && (
              <TabsTrigger value="queue" className={settingsTabClassName}>
                <IconNumber className="size-4" />
                <span>Antrean</span>
              </TabsTrigger>
            )}
            <TabsTrigger value="profile" className={settingsTabClassName}>
              <IconUser className="size-4" />
              <span>Profil Pengguna</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: STORE & TAX SETTINGS */}
          {isOwner && (
            <TabsContent value="store" className="mt-0 min-w-0">
              <Card className="overflow-hidden rounded-xl">
                <CardHeader className="border-b">
                  <CardTitle className="text-base font-semibold">
                    Profil Toko
                  </CardTitle>
                  <CardDescription>
                    Informasi yang tampil pada struk dan digunakan dalam
                    transaksi.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {isLoadingSettings ? (
                    <div className="flex items-center justify-center py-10">
                      <Spinner className="size-6 text-muted-foreground" />
                    </div>
                  ) : (
                    <form onSubmit={handleSaveSettings}>
                      <div className="divide-y">
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <Label
                              htmlFor="defaultMinStock"
                              className="text-sm font-medium"
                            >
                              Batas Stok Minimum
                            </Label>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              Peringatan stok rendah menggunakan batas ini.
                            </p>
                          </div>
                          <Input
                            id="defaultMinStock"
                            type="number"
                            min="0"
                            value={settings.defaultMinStock}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                defaultMinStock:
                                  Number.parseInt(e.target.value, 10) || 0,
                              })
                            }
                            disabled={!isOwner || isSavingSettings}
                            className="h-10 text-sm"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <Label
                              htmlFor="taxMode"
                              className="text-sm font-medium"
                            >
                              Mode Pajak (PPN)
                            </Label>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              Tentukan cara pajak dihitung pada transaksi.
                            </p>
                          </div>
                          <Select
                            value={settings.taxMode}
                            onValueChange={(val) =>
                              setSettings({
                                ...settings,
                                taxMode:
                                  (val as StoreSettings["taxMode"]) || "none",
                              })
                            }
                            disabled={!isOwner || isSavingSettings}
                          >
                            <SelectTrigger
                              id="taxMode"
                              className="h-10 w-full text-sm data-[size=default]:h-10"
                            >
                              <SelectValue placeholder="Pilih mode pajak" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">
                                Tanpa Pajak (0%)
                              </SelectItem>
                              <SelectItem value="inclusive">
                                Termasuk Pajak (Inclusive)
                              </SelectItem>
                              <SelectItem value="exclusive">
                                Pajak Tambahan (Exclusive)
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <Label
                              htmlFor="taxRate"
                              className="text-sm font-medium"
                            >
                              Tarif Pajak (%)
                            </Label>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              Digunakan saat mode pajak tidak dinonaktifkan.
                            </p>
                          </div>
                          <Input
                            id="taxRate"
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={settings.taxRate}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                taxRate: Number.parseFloat(e.target.value) || 0,
                              })
                            }
                            disabled={
                              !isOwner ||
                              settings.taxMode === "none" ||
                              isSavingSettings
                            }
                            className="h-10 text-sm"
                          />
                        </div>
                      </div>

                      {isOwner && (
                        <div className="flex flex-col gap-3 border-t bg-muted/20 px-4 pb-0 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                          <p className="text-xs text-muted-foreground">
                            Pengaturan ini berlaku untuk seluruh transaksi toko.
                          </p>
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => void loadSettings()}
                              disabled={isLoadingSettings || isSavingSettings}
                            >
                              Atur Ulang
                            </Button>
                            <Button type="submit" disabled={isSavingSettings}>
                              {isSavingSettings ? (
                                <Spinner className="mr-2 size-4" />
                              ) : null}
                              Simpan Perubahan
                            </Button>
                          </div>
                        </div>
                      )}
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {isOwner && (
            <TabsContent value="receipt" className="mt-0 min-w-0">
              <Card className="overflow-hidden rounded-xl">
                <CardHeader className="border-b">
                  <CardTitle className="text-base font-semibold">
                    Pengaturan Struk
                  </CardTitle>
                  <CardDescription>
                    Atur informasi, label, dan pesan yang dicetak pada struk.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {isLoadingSettings ? (
                    <div className="flex items-center justify-center py-10">
                      <Spinner className="size-6 text-muted-foreground" />
                    </div>
                  ) : (
                    <form onSubmit={handleSaveSettings}>
                      <div className="divide-y">
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <Label htmlFor="storeName">Nama Toko</Label>
                            <p className="text-xs text-muted-foreground">
                              Nama usaha yang tercetak pada struk.
                            </p>
                          </div>
                          <Input
                            id="storeName"
                            value={settings.storeName}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                storeName: e.target.value,
                              })
                            }
                            disabled={!isOwner || isSavingSettings}
                            className="h-10 text-sm"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <Label htmlFor="storeAddress">Alamat Toko</Label>
                            <p className="text-xs text-muted-foreground">
                              Alamat yang tercetak pada struk.
                            </p>
                          </div>
                          <Textarea
                            id="storeAddress"
                            rows={2}
                            value={settings.storeAddress}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                storeAddress: e.target.value,
                              })
                            }
                            disabled={!isOwner || isSavingSettings}
                            className="min-h-20 resize-none text-sm"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <Label htmlFor="receiptFooter">
                              Catatan kaki struk
                            </Label>
                            <p className="text-xs text-muted-foreground">
                              Pesan bebas di bagian bawah struk. Baris baru akan
                              ikut dicetak.
                            </p>
                          </div>
                          <Textarea
                            id="receiptFooter"
                            rows={3}
                            value={settings.receiptFooter}
                            onChange={(e) =>
                              setSettings({
                                ...settings,
                                receiptFooter: e.target.value,
                              })
                            }
                            disabled={!isOwner || isSavingSettings}
                            className="resize-y text-sm"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">
                              Teks label struk
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Ubah tulisan di depan nilai pada struk. Kosongkan
                              jika label tidak diperlukan.
                            </p>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {(
                              [
                                ["transactionNumber", "Nomor transaksi"],
                                ["date", "Waktu"],
                                ["cashierName", "Kasir"],
                                ["paymentMethod", "Metode pembayaran"],
                                ["shiftId", "ID shift"],
                                ["subtotal", "Subtotal"],
                                ["discount", "Diskon"],
                                ["total", "Total"],
                                ["paidAmountCash", "Pembayaran tunai"],
                                ["paidAmountOther", "Pembayaran non-tunai"],
                                ["change", "Kembalian"],
                                ["itemNote", "Catatan produk"],
                              ] as const
                            ).map(([key, label]) => (
                              <div key={key} className="space-y-1">
                                <Label
                                  htmlFor={`receipt-label-${key}`}
                                  className="text-xs"
                                >
                                  {label}
                                </Label>
                                <Input
                                  id={`receipt-label-${key}`}
                                  value={settings.receiptLabels[key]}
                                  onChange={(e) =>
                                    setSettings((current) => ({
                                      ...current,
                                      receiptLabels: {
                                        ...current.receiptLabels,
                                        [key]: e.target.value,
                                      },
                                    }))
                                  }
                                  disabled={!isOwner || isSavingSettings}
                                  className="h-9 text-sm"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">Isi struk</p>
                            <p className="text-xs text-muted-foreground">
                              Pilih bagian yang akan dicetak.
                            </p>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {RECEIPT_DISPLAY_FIELDS.map((field) => (
                              <Label
                                key={field.key}
                                htmlFor={`receipt-field-${field.key}`}
                                className="flex min-h-10 items-center gap-3 rounded-md border px-3 py-2 text-sm font-normal"
                              >
                                <Switch
                                  id={`receipt-field-${field.key}`}
                                  checked={settings.receiptFields.includes(
                                    field.key
                                  )}
                                  onCheckedChange={(checked) =>
                                    setSettings((current) => ({
                                      ...current,
                                      receiptFields: checked
                                        ? [...current.receiptFields, field.key]
                                        : current.receiptFields.filter(
                                            (item) => item !== field.key
                                          ),
                                    }))
                                  }
                                  disabled={!isOwner || isSavingSettings}
                                />
                                <span>{field.label}</span>
                              </Label>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                          <div className="space-y-1">
                            <p className="text-sm font-medium">
                              Pratinjau langsung
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Pratinjau mengikuti perubahan teks dan isi struk
                              di atas.
                            </p>
                          </div>
                          <div className="rounded-xl bg-muted/40 p-4 sm:p-6">
                            <div className="mx-auto mb-3 flex max-w-[280px] justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant={
                                  previewPaymentMethod === "CASH"
                                    ? "default"
                                    : "outline"
                                }
                                onClick={() => setPreviewPaymentMethod("CASH")}
                              >
                                Tunai
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={
                                  previewPaymentMethod === "QRIS"
                                    ? "default"
                                    : "outline"
                                }
                                onClick={() => setPreviewPaymentMethod("QRIS")}
                              >
                                QRIS
                              </Button>
                            </div>
                            <div className="mx-auto w-full max-w-[280px] space-y-2 bg-white px-5 py-6 font-mono text-[11px] leading-relaxed text-black shadow-md">
                              {(settings.receiptFields.includes("logo") ||
                                settings.receiptFields.includes("storeName") ||
                                settings.receiptFields.includes(
                                  "storeAddress"
                                )) && (
                                <div className="space-y-1 text-center">
                                  {settings.receiptFields.includes("logo") && (
                                    <img
                                      src="/logo/logo.png"
                                      alt="Logo toko pada struk"
                                      className="mx-auto mb-3 max-h-14 max-w-36 object-contain brightness-0"
                                    />
                                  )}
                                  {settings.receiptFields.includes(
                                    "storeName"
                                  ) && (
                                    <p className="font-bold uppercase">
                                      {settings.storeName || "Nama Toko"}
                                    </p>
                                  )}
                                  {settings.receiptFields.includes(
                                    "storeAddress"
                                  ) && (
                                    <p className="whitespace-pre-line text-[10px]">
                                      {settings.storeAddress || "Alamat Toko"}
                                    </p>
                                  )}
                                </div>
                              )}
                              {(settings.receiptFields.includes(
                                "transactionNumber"
                              ) ||
                                settings.receiptFields.includes("date") ||
                                settings.receiptFields.includes(
                                  "cashierName"
                                ) ||
                                settings.receiptFields.includes(
                                  "paymentMethod"
                                ) ||
                                settings.receiptFields.includes("shiftId")) && (
                                <div className="space-y-0.5 border-y border-dashed py-2">
                                  {settings.receiptFields.includes(
                                    "transactionNumber"
                                  ) && (
                                    <PreviewReceiptLine
                                      label={
                                        settings.receiptLabels.transactionNumber
                                      }
                                      value="TRX-CONTOH-001"
                                    />
                                  )}
                                  {settings.receiptFields.includes("date") && (
                                    <PreviewReceiptLine
                                      label={settings.receiptLabels.date}
                                      value="05/12/2026 10.30"
                                    />
                                  )}
                                  {settings.receiptFields.includes(
                                    "cashierName"
                                  ) && (
                                    <PreviewReceiptLine
                                      label={settings.receiptLabels.cashierName}
                                      value="Nama Kasir"
                                    />
                                  )}
                                  {settings.receiptFields.includes(
                                    "paymentMethod"
                                  ) && (
                                    <PreviewReceiptLine
                                      label={
                                        settings.receiptLabels.paymentMethod
                                      }
                                      value={
                                        previewPaymentMethod === "CASH"
                                          ? "Tunai"
                                          : "QRIS"
                                      }
                                    />
                                  )}
                                  {settings.receiptFields.includes(
                                    "shiftId"
                                  ) && (
                                    <PreviewReceiptLine
                                      label={settings.receiptLabels.shiftId}
                                      value="SHIFT-001"
                                    />
                                  )}
                                </div>
                              )}
                              {settings.receiptFields.includes("items") && (
                                <div className="space-y-1 border-b border-dashed pb-2">
                                  <PreviewReceiptLine
                                    label="2x Kopi Susu"
                                    value="Rp 36.000"
                                  />
                                  <PreviewReceiptLine
                                    label="  + Extra shot"
                                    value="Rp 8.000"
                                  />
                                </div>
                              )}
                              {settings.receiptFields.includes("subtotal") && (
                                <PreviewReceiptLine
                                  label={settings.receiptLabels.subtotal}
                                  value="Rp 45.000"
                                />
                              )}
                              {settings.receiptFields.includes("discount") && (
                                <PreviewReceiptLine
                                  label={settings.receiptLabels.discount}
                                  value="-Rp 5.000"
                                />
                              )}
                              {settings.receiptFields.includes("total") && (
                                <div className="border-t border-dashed pt-2 font-bold">
                                  <PreviewReceiptLine
                                    label={settings.receiptLabels.total}
                                    value="Rp 40.000"
                                  />
                                </div>
                              )}
                              {settings.receiptFields.includes(
                                "paidAmount"
                              ) && (
                                <PreviewReceiptLine
                                  label={
                                    previewPaymentMethod === "CASH"
                                      ? settings.receiptLabels.paidAmountCash
                                      : settings.receiptLabels.paidAmountOther
                                  }
                                  value="Rp 50.000"
                                />
                              )}
                              {settings.receiptFields.includes("change") &&
                                previewPaymentMethod === "CASH" && (
                                  <PreviewReceiptLine
                                    label={settings.receiptLabels.change}
                                    value="Rp 10.000"
                                  />
                                )}
                              {settings.receiptFields.includes("footer") &&
                                settings.receiptFooter && (
                                  <p className="whitespace-pre-line border-t border-dashed pt-2 text-center">
                                    {settings.receiptFooter}
                                  </p>
                                )}
                              {settings.receiptFields.length === 0 && (
                                <p className="py-8 text-center text-muted-foreground">
                                  Semua informasi disembunyikan.
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      {isOwner && (
                        <div className="flex flex-col gap-3 border-t bg-muted/20 px-4 pb-0 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                          <p className="text-xs text-muted-foreground">
                            Perubahan berlaku untuk struk berikutnya.
                          </p>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => void loadSettings()}
                              disabled={isLoadingSettings || isSavingSettings}
                            >
                              Atur Ulang
                            </Button>
                            <Button type="submit" disabled={isSavingSettings}>
                              {isSavingSettings ? (
                                <Spinner className="mr-2 size-4" />
                              ) : null}
                              Simpan Perubahan
                            </Button>
                          </div>
                        </div>
                      )}
                    </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* TAB 2: DEVICE MANAGEMENT */}
          <TabsContent value="devices" className="mt-0 min-w-0">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Perangkat Kasir Terdaftar
                  </CardTitle>
                  <CardDescription>
                    Otorisasi tablet kasir untuk sinkronisasi transaksi offline
                    dan pelacakan audit.
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setAddDeviceOpen(true)}
                >
                  <IconPlus className="size-4" />
                  <span>Tambah Perangkat</span>
                </Button>
              </CardHeader>
              <CardContent>
                {isLoadingDevices ? (
                  <div className="flex items-center justify-center py-10">
                    <Spinner className="size-6 text-muted-foreground" />
                  </div>
                ) : devices.length === 0 ? (
                  <div className="py-12 text-center text-sm text-muted-foreground border rounded-xl border-dashed">
                    Belum ada perangkat kasir terdaftar. Daftarkan tablet kasir
                    Anda di sini.
                  </div>
                ) : (
                  <div className="rounded-xl border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Kode</TableHead>
                          <TableHead>Nama Perangkat</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Terakhir Dilihat</TableHead>
                          <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {devices.map((device) => (
                          <TableRow key={device.id}>
                            <TableCell className="font-mono font-medium">
                              {device.code}
                            </TableCell>
                            <TableCell>{device.name}</TableCell>
                            <TableCell>
                              {device.isActive ? (
                                <Badge
                                  variant="outline"
                                  className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
                                >
                                  Aktif
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="border-muted text-muted-foreground"
                                >
                                  Nonaktif
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {device.lastSeenAt
                                ? new Date(device.lastSeenAt).toLocaleString(
                                    "id-ID"
                                  )
                                : "Belum pernah"}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => void handleToggleDevice(device)}
                                className="text-xs"
                              >
                                {device.isActive ? (
                                  <>
                                    <IconX className="mr-1 size-3.5" />
                                    Nonaktifkan
                                  </>
                                ) : (
                                  <>
                                    <IconCheck className="mr-1 size-3.5" />
                                    Aktifkan
                                  </>
                                )}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* CARD: BLUETOOTH THERMAL PRINTER (ESC/POS 58MM) */}
            <Card className="mt-4">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <IconBluetooth className="size-5 text-emerald-600" />
                    <span>Printer Kasir Bluetooth (ESC/POS 58mm)</span>
                  </CardTitle>
                  <CardDescription>
                    Pengaturan koneksi nirkabel printer thermal (misal EPPOS
                    EP-RPP02 / POS-58) via Web Bluetooth API.
                  </CardDescription>
                </div>
                <Badge
                  variant={btStatus === "connected" ? "default" : "secondary"}
                  className={
                    btStatus === "connected"
                      ? "bg-emerald-600 text-white"
                      : "bg-muted text-muted-foreground"
                  }
                >
                  {btStatus === "connected"
                    ? "Terhubung"
                    : btStatus === "connecting"
                      ? "Menghubungkan..."
                      : "Terputus"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border p-4 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                      Status Driver Web Bluetooth
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {isBtSupported
                        ? `Web Bluetooth didukung · ${btDeviceName ? `Perangkat: ${btDeviceName}` : "Belum ada printer aktif"}`
                        : "Web Bluetooth tidak didukung pada browser ini (gunakan Chrome di Android/Desktop via HTTPS)"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {btStatus === "connected" ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={disconnectBluetooth}
                          className="text-xs"
                        >
                          Putuskan
                        </Button>
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          onClick={handleTestPrint}
                          disabled={isBtPrinting}
                          className="text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          {isBtPrinting ? (
                            <IconRefresh className="size-3.5 animate-spin" />
                          ) : (
                            <IconPrinter className="size-3.5" />
                          )}
                          <span>
                            {isBtPrinting ? "Mencetak..." : "Uji Cetak Struk"}
                          </span>
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={handleTestPrint}
                        disabled={isBtPrinting || !isBtSupported}
                        className="text-xs gap-1.5 bg-primary"
                      >
                        <IconBluetooth className="size-3.5" />
                        <span>Sambungkan & Uji Cetak</span>
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t text-xs">
                  <span className="text-muted-foreground">
                    Ingin melakukan benchmark MTU paket atau pengujian GATT
                    lanjutan?
                  </span>
                  <Link to="/dashboard/printer-spike">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1.5 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10"
                    >
                      <IconDeviceTablet className="size-3.5" />
                      <span>Halaman Uji Spike EPPOS (T-08)</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: QUEUE COUNTER */}
          {isOwner && (
            <TabsContent value="queue" className="mt-0 min-w-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base font-semibold">
                    Nomor Antrean Pesanan
                  </CardTitle>
                  <CardDescription>
                    Nomor antrean pesanan bertambah secara berurutan dan dapat
                    direset setiap awal hari operasional.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-xl border p-4 bg-muted/40 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Pengaturan Reset Harian
                      </p>
                      <p className="text-sm font-semibold mt-0.5">
                        Reset otomatis setiap pukul 00:00 WIB (atau manual oleh
                        Pemilik)
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleResetQueue()}
                      disabled={!isOwner || isResettingQueue}
                      className="gap-1.5"
                    >
                      <IconRefresh className="size-4" />
                      <span>
                        {isResettingQueue
                          ? "Mereset…"
                          : "Reset Antrean Sekarang"}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* TAB 4: USER PROFILE */}
          <TabsContent value="profile" className="mt-0 min-w-0 space-y-6">
            <Card className="overflow-hidden rounded-xl">
              <CardHeader className="border-b">
                <CardTitle className="text-base font-semibold">
                  Profil Akun
                </CardTitle>
                <CardDescription>
                  Perbarui username akun {isOwner ? "Pemilik" : "Admin"} Anda.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <form onSubmit={handleSaveUsername}>
                  <div className="divide-y">
                    <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                      <div className="space-y-1">
                        <span className="text-sm font-medium">Peran Akun</span>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Hak akses akun saat ini.
                        </p>
                      </div>
                      <div className="flex items-center">
                        <Badge variant="outline">
                          {isOwner ? "Owner (Pemilik)" : "Admin"}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                      <div className="space-y-1">
                        <Label
                          htmlFor="profileUsername"
                          className="text-sm font-medium"
                        >
                          Username
                        </Label>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Digunakan untuk masuk ke dashboard.
                        </p>
                      </div>
                      <div>
                        <Input
                          id="profileUsername"
                          value={profileUsername}
                          onChange={(e) => setProfileUsername(e.target.value)}
                          disabled={isSavingProfile}
                          minLength={3}
                          maxLength={64}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end border-t bg-muted/20 px-4 pb-0 pt-4 sm:px-5">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isSavingProfile || !profileUserId}
                      className="gap-1.5"
                    >
                      {isSavingProfile && <Spinner className="size-3.5" />}
                      <span>
                        {isSavingProfile ? "Menyimpan..." : "Simpan Username"}
                      </span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="overflow-hidden rounded-xl">
              <CardHeader className="border-b">
                <CardTitle className="text-base font-semibold">
                  Ganti Kata Sandi
                </CardTitle>
                <CardDescription>
                  Gunakan kata sandi yang kuat minimal 8 karakter.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <form onSubmit={handleChangePassword}>
                  <div className="divide-y">
                    <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                      <div className="space-y-1">
                        <Label
                          htmlFor="currentPassword"
                          className="text-sm font-medium"
                        >
                          Kata Sandi Saat Ini
                        </Label>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Verifikasi kata sandi lama Anda.
                        </p>
                      </div>
                      <div>
                        <Input
                          id="currentPassword"
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          disabled={isChangingPassword}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                      <div className="space-y-1">
                        <Label
                          htmlFor="newPassword"
                          className="text-sm font-medium"
                        >
                          Kata Sandi Baru
                        </Label>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Minimal 8 karakter.
                        </p>
                      </div>
                      <div>
                        <Input
                          id="newPassword"
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          disabled={isChangingPassword}
                          minLength={8}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
                      <div className="space-y-1">
                        <Label
                          htmlFor="confirmPassword"
                          className="text-sm font-medium"
                        >
                          Konfirmasi Kata Sandi Baru
                        </Label>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Ulangi kata sandi baru Anda.
                        </p>
                      </div>
                      <div>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          disabled={isChangingPassword}
                          minLength={8}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end border-t bg-muted/20 px-4 pb-0 pt-4 sm:px-5">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isChangingPassword}
                      className="gap-1.5"
                    >
                      {isChangingPassword && <Spinner className="size-3.5" />}
                      <span>
                        {isChangingPassword ? "Mengubah..." : "Ubah Kata Sandi"}
                      </span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* DIALOG ADD DEVICE */}
      <Dialog open={addDeviceOpen} onOpenChange={setAddDeviceOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Daftarkan Perangkat Baru</DialogTitle>
            <DialogDescription>
              Tambahkan perangkat kasir baru dengan kode identifikasi unik.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateDevice} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="deviceCode" className="text-xs font-medium">
                Kode Perangkat
              </Label>
              <Input
                id="deviceCode"
                placeholder="Contoh: TAB-01 / POS-KASIR"
                value={newDeviceCode}
                onChange={(e) => setNewDeviceCode(e.target.value)}
                required
                autoFocus
                disabled={isSubmittingDevice}
                className="h-10 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deviceName" className="text-xs font-medium">
                Nama Perangkat
              </Label>
              <Input
                id="deviceName"
                placeholder="Contoh: Tablet Kasir Depan"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                required
                disabled={isSubmittingDevice}
                className="h-10 text-sm"
              />
            </div>

            <DialogFooter className="pb-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddDeviceOpen(false)}
                disabled={isSubmittingDevice}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingDevice}
                className="gap-1.5"
              >
                {isSubmittingDevice && <Spinner className="size-3.5" />}
                <span>
                  {isSubmittingDevice ? "Mendaftarkan…" : "Daftarkan"}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

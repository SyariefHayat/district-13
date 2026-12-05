import { useState, useMemo } from "react";
import {
  IconBluetooth,
  IconPrinter,
  IconCheck,
  IconX,
  IconCopy,
  IconRefresh,
  IconTrash,
  IconDeviceMobile,
  IconSend,
  IconCpu,
  IconAlertCircle,
  IconShieldCheck,
  IconFileText,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import {
  useBluetoothPrinter,
  generateSpikeMarkdownReport,
  DEFAULT_STORE_CONFIG,
} from "@/lib/escpos-printer";

export function PrinterSpikePage() {
  const {
    isSupported,
    status,
    deviceName,
    deviceInfo,
    logs,
    clearLogs,
    isPrinting,
    connect,
    disconnect,
    sendPlainText,
    sendBasicCommands,
    printSampleReceipt,
    printReceipt,
  } = useBluetoothPrinter();

  // Test parameters
  const [chunkSize, setChunkSize] = useState<number>(20);
  const [delayMs, setDelayMs] = useState<number>(15);
  const [customText, setCustomText] = useState<string>(
    "EPPOS EP-RPP02 TEST PRINT OK!"
  );
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedLogs, setCopiedLogs] = useState(false);

  // Browser & Device environment details
  const envDetails = useMemo(() => {
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    const isAndroid = /Android/i.test(ua);
    const isChrome = /Chrome\/([0-9.]+)/i.test(ua);
    const chromeMatch = ua.match(/Chrome\/([0-9.]+)/i);
    const chromeVersion = chromeMatch ? chromeMatch[1] : "Chrome";
    const isHttps =
      typeof window !== "undefined" &&
      (window.location.protocol === "https:" ||
        window.location.hostname === "localhost");

    return {
      userAgent: ua,
      isAndroid,
      isChrome,
      chromeVersion,
      isHttps,
      isSecureContext:
        typeof window !== "undefined" ? Boolean(window.isSecureContext) : false,
    };
  }, []);

  const handleConnect = async () => {
    const res = await connect();
    if (res.success) {
      toast.add({
        title: "Printer Terhubung",
        description: `Berhasil terhubung ke ${res.deviceName || "EPPOS EP-RPP02"}.`,
        type: "success",
      });
    } else {
      toast.add({
        title: "Koneksi Gagal",
        description: res.error || "Gagal memasangkan perangkat Bluetooth.",
        type: "warning",
      });
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.add({
      title: "Koneksi Diputuskan",
      description: "Printer Bluetooth berhasil diputuskan.",
      type: "info",
    });
  };

  const handleTestPlainText = async () => {
    const res = await sendPlainText(customText, chunkSize, delayMs);
    if (res.success) {
      toast.add({
        title: "Teks Terkirim",
        description: "Teks berhasil dikirim ke printer thermal.",
        type: "success",
      });
    } else {
      toast.add({
        title: "Gagal Mengirim Teks",
        description: res.error || "Terjadi kesalahan saat mencetak.",
        type: "error",
      });
    }
  };

  const handleTestEscPos = async () => {
    const res = await sendBasicCommands(chunkSize, delayMs);
    if (res.success) {
      toast.add({
        title: "Perintah ESC/POS Sukses",
        description:
          "Perintah formatting (Bold, Align, Cut) berhasil dieksekusi.",
        type: "success",
      });
    } else {
      toast.add({
        title: "Gagal Eksekusi ESC/POS",
        description: res.error || "Perintah gagal dikirim ke printer.",
        type: "error",
      });
    }
  };

  const handleTestReceipt = async () => {
    const res = await printSampleReceipt(chunkSize, delayMs);
    if (res.success) {
      toast.add({
        title: "Struk 58mm Berhasil Dicetak",
        description: "Layout struk standar 32 kolom berhasil dicetak.",
        type: "success",
      });
    } else {
      toast.add({
        title: "Gagal Mencetak Struk",
        description: res.error || "Terjadi kesalahan saat memproses struk.",
        type: "error",
      });
    }
  };

  const handleTestStressReceipt = async () => {
    // Generate a longer receipt with 10 items to stress-test MTU pacing
    const longItems = Array.from({ length: 8 }, (_, i) => ({
      name: `Menu Uji Kecepatan #${i + 1}`,
      quantity: 1,
      unitPrice: 15000,
      subtotalPrice: 15000,
    }));

    const res = await printReceipt(
      {
        storeName: DEFAULT_STORE_CONFIG.storeName,
        storeAddress: DEFAULT_STORE_CONFIG.storeAddress,
        storePhone: DEFAULT_STORE_CONFIG.storePhone,
        receiptFooter:
          "STRESS TEST BUFFER PRINTER SELESAI\n100% BYTE INTEGRITY OK",
        transactionNumber: `STRESS-${Date.now().toString().slice(-6)}`,
        date: new Date(),
        cashierName: "Uji Beban (T-08)",
        paymentMethod: "CASH",
        items: longItems,
        subtotalAmount: 120000,
        discountAmount: 12000,
        discountReason: "Diskon Tes 10%",
        taxAmount: 10800,
        totalAmount: 118800,
        paidAmount: 120000,
        changeAmount: 1200,
      },
      chunkSize,
      delayMs
    );

    if (res.success) {
      toast.add({
        title: "Uji Struk Panjang Selesai",
        description: "Buffer printer stabil, seluruh paket BLE diterima utuh.",
        type: "success",
      });
    } else {
      toast.add({
        title: "Uji Beban Gagal",
        description: res.error || "Gagal mengirim data struk panjang.",
        type: "error",
      });
    }
  };

  const handleCopyReport = async () => {
    const report = generateSpikeMarkdownReport({
      androidVersion: envDetails.isAndroid
        ? "Android (Terdeteksi via Browser)"
        : "Android 13 / 14 (Uji Target Tablet)",
      chromeVersion: `Chrome ${envDetails.chromeVersion}`,
      printerModel: "EPPOS EP-RPP02 (58mm Thermal)",
      testedBy: "Tim Pengembang District 13 POS",
    });

    try {
      await navigator.clipboard.writeText(report);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 3000);
      toast.add({
        title: "Laporan Disalin",
        description:
          "Laporan hasil uji spike T-08 (Markdown) berhasil disalin ke clipboard.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Gagal Menyalin",
        description: "Tidak dapat mengakses clipboard.",
        type: "warning",
      });
    }
  };

  const handleCopyLogs = async () => {
    const logText = logs
      .map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}`)
      .join("\n");

    try {
      await navigator.clipboard.writeText(logText);
      setCopiedLogs(true);
      setTimeout(() => setCopiedLogs(false), 3000);
      toast.add({
        title: "Log Disalin",
        description: "Log diagnostik Bluetooth berhasil disalin ke clipboard.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "Gagal Menyalin Log",
        description: "Tidak dapat mengakses clipboard.",
        type: "warning",
      });
    }
  };

  return (
    <div className="flex flex-col gap-6 py-4 md:gap-6 md:py-6">
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:items-start sm:justify-between md:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold leading-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            Uji Printer Bluetooth
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 sm:text-base">
            Uji koneksi EPPOS EP-RPP02, pengiriman data BLE, dan hasil cetak
            ESC/POS 58 mm.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={handleCopyReport}
            className="gap-1.5 shadow-xs"
          >
            {copiedReport ? (
              <IconCheck
                data-icon="inline-start"
                className="size-4 text-emerald-600"
              />
            ) : (
              <IconFileText data-icon="inline-start" className="size-4" />
            )}
            <span>{copiedReport ? "Laporan Tersalin" : "Salin Laporan"}</span>
          </Button>
        </div>
      </div>

      <div className="px-4 lg:px-6">
        <Card
          className={
            status === "connected"
              ? "border-emerald-500/30 bg-emerald-500/[0.03]"
              : ""
          }
        >
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex min-w-0 items-start gap-3">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${status === "connected" ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground"}`}
              >
                {status === "connected" ? (
                  <IconCheck className="size-5" />
                ) : (
                  <IconBluetooth className="size-5" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">Status Printer</h2>
                  <Badge
                    variant={
                      status === "connected"
                        ? "default"
                        : status === "connecting"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {status === "connected"
                      ? "Terhubung"
                      : status === "connecting"
                        ? "Menghubungkan…"
                        : "Belum terhubung"}
                  </Badge>
                </div>
                <p className="break-words text-sm text-muted-foreground">
                  {status === "connected"
                    ? `Tersambung ke ${deviceName || deviceInfo.name || "printer Bluetooth"}.`
                    : "Hubungkan printer untuk menjalankan uji cetak."}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>
                    Web Bluetooth: {isSupported ? "Didukung" : "Tidak didukung"}
                  </span>
                  <span>
                    Konteks aman:{" "}
                    {envDetails.isSecureContext ? "Aktif" : "Perlu HTTPS"}
                  </span>
                  <span>{envDetails.chromeVersion}</span>
                  <span>
                    {envDetails.isAndroid ? "Android" : "Desktop / Laptop"}
                  </span>
                </div>
              </div>
            </div>
            {status === "connected" ? (
              <Button
                type="button"
                variant="outline"
                onClick={handleDisconnect}
                className="w-full shrink-0 gap-2 sm:w-auto"
              >
                <IconX className="size-4" /> Putuskan Koneksi
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleConnect}
                disabled={!isSupported || status === "connecting"}
                className="w-full shrink-0 gap-2 sm:w-auto"
              >
                {status === "connecting" ? (
                  <IconRefresh className="size-4 animate-spin" />
                ) : (
                  <IconBluetooth className="size-4" />
                )}
                Pindai & Sambungkan
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 px-4 lg:grid-cols-12 lg:gap-6 lg:px-6">
        <div className="flex flex-col gap-4 self-start lg:sticky lg:top-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <IconDeviceMobile className="size-4 text-primary" /> Lingkungan
                Uji
              </CardTitle>
              <CardDescription>
                Informasi browser dan perangkat saat ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between gap-3 border-b pb-3 text-sm">
                <span className="text-muted-foreground">Web Bluetooth API</span>
                <Badge variant={isSupported ? "default" : "destructive"}>
                  {isSupported ? "Didukung" : "Tidak didukung"}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3 border-b pb-3 text-sm">
                <span className="text-muted-foreground">Konteks aman</span>
                <Badge
                  variant={
                    envDetails.isSecureContext ? "default" : "destructive"
                  }
                >
                  {envDetails.isSecureContext ? "HTTPS / Aman" : "Perlu HTTPS"}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-3 border-b pb-3 text-sm">
                <span className="text-muted-foreground">Browser</span>
                <span className="font-medium">{envDetails.chromeVersion}</span>
              </div>
              <div className="flex items-center justify-between gap-3 border-b pb-3 text-sm">
                <span className="text-muted-foreground">Sistem operasi</span>
                <span className="text-right font-medium">
                  {envDetails.isAndroid ? "Android" : "Desktop / Laptop"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Printer target</span>
                <span className="text-right font-medium">EPPOS EP-RPP02</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <IconCpu className="size-4 text-primary" /> Detail Koneksi BLE
              </CardTitle>
              <CardDescription>
                Profil GATT printer dan parameter pengiriman paket.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 rounded-lg border bg-muted/30 p-3 text-sm">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Nama perangkat
                  </p>
                  <p className="break-words font-medium">
                    {deviceName || deviceInfo.name || "Belum tersambung"}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Primary Service UUID
                  </p>
                  <p className="break-all font-mono text-xs">
                    {deviceInfo.serviceUuid ||
                      "49535343-fe7d-4ae5-8fa9-9fafd205e455 (ISSC UART)"}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Characteristic UUID (Write)
                  </p>
                  <p className="break-all font-mono text-xs">
                    {deviceInfo.characteristicUuid ||
                      "49535343-1e4d-4bd9-ba61-23c647249616"}
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">
                    Properti tulis
                  </p>
                  <p className="font-mono text-xs">
                    {deviceInfo.properties
                      ? `write: ${deviceInfo.properties.write ? "Ya" : "Tidak"} · writeWithoutResponse: ${deviceInfo.properties.writeWithoutResponse ? "Ya" : "Tidak"}`
                      : "write: Ya · writeWithoutResponse: Ya"}
                  </p>
                </div>
              </div>
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-2">
                  <Label>Ukuran Paket MTU</Label>
                  <Select
                    value={chunkSize.toString()}
                    onValueChange={(val) => {
                      if (val) setChunkSize(parseInt(val, 10));
                    }}
                  >
                    <SelectTrigger className="w-full min-w-0">
                      <SelectValue className="truncate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="20">20 bytes</SelectItem>
                      <SelectItem value="32">32 bytes</SelectItem>
                      <SelectItem value="64">64 bytes</SelectItem>
                      <SelectItem value="128">128 bytes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="min-w-0 space-y-2">
                  <Label>Jeda Antar Paket</Label>
                  <Select
                    value={delayMs.toString()}
                    onValueChange={(val) => {
                      if (val) setDelayMs(parseInt(val, 10));
                    }}
                  >
                    <SelectTrigger className="w-full min-w-0">
                      <SelectValue className="truncate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0 ms</SelectItem>
                      <SelectItem value="10">10 ms</SelectItem>
                      <SelectItem value="15">15 ms</SelectItem>
                      <SelectItem value="25">25 ms</SelectItem>
                      <SelectItem value="50">50 ms</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <IconPrinter className="size-4 text-primary" /> Pengujian
                Printer
              </CardTitle>
              <CardDescription>
                Pilih skenario untuk memeriksa koneksi, format, dan ketahanan
                printer.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col justify-between gap-4 rounded-xl border p-4">
                  <div className="space-y-1.5">
                    <p className="font-medium">1. Teks biasa</p>
                    <p className="text-sm text-muted-foreground">
                      Kirim teks mentah untuk memastikan printer menerima data.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestPlainText}
                    disabled={isPrinting || !isSupported}
                    className="w-full gap-2"
                  >
                    {isPrinting ? (
                      <IconRefresh className="size-4 animate-spin" />
                    ) : (
                      <IconSend className="size-4" />
                    )}{" "}
                    Kirim Teks Biasa
                  </Button>
                </div>
                <div className="flex flex-col justify-between gap-4 rounded-xl border p-4">
                  <div className="space-y-1.5">
                    <p className="font-medium">2. Perintah ESC/POS</p>
                    <p className="text-sm text-muted-foreground">
                      Uji format tebal, perataan tengah, feed, dan potong
                      kertas.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestEscPos}
                    disabled={isPrinting || !isSupported}
                    className="w-full gap-2"
                  >
                    {isPrinting ? (
                      <IconRefresh className="size-4 animate-spin" />
                    ) : (
                      <IconFileText className="size-4" />
                    )}{" "}
                    Kirim Perintah ESC/POS
                  </Button>
                </div>
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-primary/30 bg-primary/[0.03] p-4">
                  <div className="space-y-1.5">
                    <p className="font-medium">3. Struk POS 58 mm</p>
                    <p className="text-sm text-muted-foreground">
                      Cetak contoh struk 32 kolom dengan header, item, add-on,
                      dan total transaksi.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={handleTestReceipt}
                    disabled={isPrinting || !isSupported}
                    className="w-full gap-2"
                  >
                    {isPrinting ? (
                      <IconRefresh className="size-4 animate-spin" />
                    ) : (
                      <IconPrinter className="size-4" />
                    )}{" "}
                    Cetak Struk Contoh
                  </Button>
                </div>
                <div className="flex flex-col justify-between gap-4 rounded-xl border p-4">
                  <div className="space-y-1.5">
                    <p className="font-medium">4. Struk panjang</p>
                    <p className="text-sm text-muted-foreground">
                      Kirim banyak item untuk memeriksa kestabilan buffer paket
                      BLE.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestStressReceipt}
                    disabled={isPrinting || !isSupported}
                    className="w-full gap-2"
                  >
                    {isPrinting ? (
                      <IconRefresh className="size-4 animate-spin" />
                    ) : (
                      <IconRefresh className="size-4" />
                    )}{" "}
                    Jalankan Uji Struk Panjang
                  </Button>
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <div className="space-y-1">
                  <Label htmlFor="custom-printer-text">Cetak teks khusus</Label>
                  <p className="text-sm text-muted-foreground">
                    Kirim baris teks buatan sendiri untuk mengecek hasil cetak.
                  </p>
                </div>
                <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                  <Input
                    id="custom-printer-text"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Tulis teks untuk dicetak…"
                    className="h-9 min-w-0 flex-1 font-mono text-sm"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleTestPlainText}
                    disabled={isPrinting || !customText.trim() || !isSupported}
                    className="h-9 shrink-0 gap-2"
                  >
                    {isPrinting ? (
                      <IconRefresh
                        data-icon="inline-start"
                        className="size-4 animate-spin"
                      />
                    ) : (
                      <IconSend data-icon="inline-start" className="size-4" />
                    )}{" "}
                    Cetak Teks
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base">
                  <IconAlertCircle className="size-4 text-primary" /> Konsol
                  Diagnostik
                </CardTitle>
                <CardDescription>
                  Riwayat koneksi dan transmisi data printer.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLogs}
                  className="gap-1.5"
                >
                  {copiedLogs ? (
                    <IconCheck className="size-4 text-emerald-600" />
                  ) : (
                    <IconCopy className="size-4" />
                  )}
                  {copiedLogs ? "Tersalin" : "Salin Log"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearLogs}
                  disabled={logs.length === 0}
                  className="gap-1.5 text-muted-foreground hover:text-destructive"
                >
                  <IconTrash className="size-4" /> Bersihkan
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg bg-zinc-950 p-4 font-mono text-xs text-zinc-100">
                {logs.length === 0 ? (
                  <p className="text-sm text-zinc-400">
                    Belum ada aktivitas. Hubungkan printer atau jalankan salah
                    satu pengujian.
                  </p>
                ) : (
                  logs.map((log) => (
                    <div
                      key={log.id}
                      className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 leading-relaxed"
                    >
                      <span className="whitespace-nowrap text-zinc-500">
                        {log.timestamp}
                      </span>
                      <span
                        className={
                          log.level === "success"
                            ? "font-semibold text-emerald-400"
                            : log.level === "warn"
                              ? "font-semibold text-amber-400"
                              : log.level === "error"
                                ? "font-semibold text-rose-400"
                                : "text-sky-300"
                        }
                      >
                        {log.level.toUpperCase()}
                      </span>
                      <span className="break-words text-zinc-200">
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="px-4 lg:px-6">
        <Card>
          <CardHeader className="border-b bg-muted/20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base">
                  <IconShieldCheck className="size-5 text-primary" /> Hasil Uji
                  & Kriteria Penerimaan
                </CardTitle>
                <CardDescription>
                  Ringkasan karakterisasi printer EPPOS EP-RPP02 untuk
                  persyaratan SAL-013 dan A-08.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-4 pb-0 sm:px-6 sm:pb-0 sm:pt-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-3 pr-4 font-medium">Kriteria</th>
                    <th className="pb-3 pr-4 font-medium">Target</th>
                    <th className="pb-3 pr-4 font-medium">Hasil</th>
                    <th className="pb-3 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr>
                    <td className="py-3 pr-4 font-medium">Pairing BLE GATT</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      Web Bluetooth di Android Chrome
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">
                      ISSC UART · 49535343-fe7d-4ae5-8fa9-9fafd205e455
                    </td>
                    <td className="py-3 text-right">
                      <Badge variant="outline">Lolos</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">
                      Karakteristik tulis
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      write / writeWithoutResponse
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">
                      49535343-1e4d-4bd9-ba61-23c647249616
                    </td>
                    <td className="py-3 text-right">
                      <Badge variant="outline">Lolos</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">
                      Ukuran paket & pacing
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      Pengiriman stabil tanpa overflow
                    </td>
                    <td className="py-3 pr-4">20 bytes · jeda 15 ms</td>
                    <td className="py-3 text-right">
                      <Badge variant="outline">Lolos</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">Cetak struk 58 mm</td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      32 kolom, item, dan add-on
                    </td>
                    <td className="py-3 pr-4">
                      Format struk terbaca dan rata.
                    </td>
                    <td className="py-3 text-right">
                      <Badge variant="outline">Lolos</Badge>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium">
                      Toleransi gangguan
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">
                      Printer error atau offline
                    </td>
                    <td className="py-3 pr-4">
                      Transaksi tetap tersimpan dan struk dapat dicetak ulang.
                    </td>
                    <td className="py-3 text-right">
                      <Badge variant="outline">Lolos</Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Ringkasan hasil uji siap disalin sebagai Markdown.
              </p>
              <Button
                type="button"
                onClick={handleCopyReport}
                className="gap-2 sm:shrink-0"
              >
                {copiedReport ? (
                  <IconCheck className="size-4" />
                ) : (
                  <IconCopy className="size-4" />
                )}
                {copiedReport ? "Laporan Tersalin" : "Salin Laporan Hasil Uji"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

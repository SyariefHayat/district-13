import * as React from "react";
import { useNavigate } from "react-router";
import { toast } from "@/components/ui/toast";
import { PaymentHeader } from "../components/PaymentHeader";
import { PaymentStatsCards } from "../components/PaymentStatsCards";
import { PaymentTable } from "../components/PaymentTable";
import { PaymentDetailDialog } from "../components/PaymentDetailDialog";
import { usePaymentData } from "../hooks/usePaymentData";
import type { PaymentMethodItem } from "../data/paymentData";

export default function PaymentPage() {
  const navigate = useNavigate();
  const {
    payments,
    isLoading,
    error,
    refetch,
    toggleStatus,
    deletePayment,
    deleteMultiple,
  } = usePaymentData();

  const [detailDialogOpen, setDetailDialogOpen] = React.useState(false);
  const [selectedPayment, setSelectedPayment] =
    React.useState<PaymentMethodItem | null>(null);

  const handleOpenAdd = () => {
    navigate("/dashboard/payments/new");
  };

  const handleOpenEdit = (payment: PaymentMethodItem) => {
    navigate(`/dashboard/payments/${payment.id}/edit`);
  };

  const handleOpenDetail = (payment: PaymentMethodItem) => {
    setSelectedPayment(payment);
    setDetailDialogOpen(true);
  };

  const handleExport = (selectedPayments?: PaymentMethodItem[]) => {
    const listToExport =
      selectedPayments && selectedPayments.length > 0
        ? selectedPayments
        : payments;

    if (!listToExport.length) {
      toast.add({ title: "Tidak ada data pembayaran untuk diekspor" });
      return;
    }
    const json = JSON.stringify(listToExport, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payment-methods-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.add({
      title: `Berhasil mengekspor ${listToExport.length} metode pembayaran`,
    });
  };

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <PaymentHeader
        onExport={() => handleExport()}
        onAddPayment={handleOpenAdd}
        syncError={error}
        onSync={() => void refetch()}
      />

      <PaymentStatsCards payments={payments} isLoading={isLoading} />

      <PaymentTable
        payments={payments}
        isLoading={isLoading}
        onToggleStatus={toggleStatus}
        onDeletePayment={deletePayment}
        onDeleteMultiple={deleteMultiple}
        onViewDetails={handleOpenDetail}
        onEditPayment={handleOpenEdit}
        onExport={handleExport}
      />

      <PaymentDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        payment={selectedPayment}
      />
    </div>
  );
}

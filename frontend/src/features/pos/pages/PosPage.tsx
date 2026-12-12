import * as React from "react";
import { useNavigate } from "react-router";
import { IconAlertCircle } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { usePos } from "../hooks/usePos";
import { PosProductCatalog } from "../components/PosProductCatalog";
import { PosCart } from "../components/PosCart";
import { PosProductAddonDialog } from "../components/PosProductAddonDialog";
import { PosPaymentModal } from "../components/PosPaymentModal";
import { PosReceiptModal } from "../components/PosReceiptModal";

export default function PosPage() {
  const navigate = useNavigate();

  const {
    products,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    filteredProducts,
    cart,
    currentShift,
    manualDiscount,
    setManualDiscount,
    paymentMethod,
    orderNotes,
    setOrderNotes,
    subtotal,
    discountAmount,
    totalAmount,
    isLoading,
    isSubmitting,
    error,
    receiptFields,
    addonProduct,
    setAddonProduct,
    isPaymentOpen,
    setIsPaymentOpen,
    lastTransaction,
    isReceiptOpen,
    setIsReceiptOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    handleProductCardClick,
    processCheckout,
    startNewTransaction,
  } = usePos();

  const isShiftOpen = Boolean(currentShift && !currentShift.closedAt);

  const cartQuantities = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      map[item.productId] = (map[item.productId] || 0) + item.quantity;
    }
    return map;
  }, [cart]);

  const productImages = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of products) {
      if (p.images && p.images.length > 0) {
        map[p.id] = p.images[0];
      }
    }
    return map;
  }, [products]);

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] w-full max-w-[1700px] flex-col gap-3 p-4 md:p-5">
      {!isShiftOpen && !isLoading && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <IconAlertCircle className="size-4 shrink-0" />
            <span>
              Belum ada shift aktif. Buka shift terlebih dahulu sebelum
              memproses transaksi.
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate("/dashboard")}
            className="h-7 text-xs shrink-0"
          >
            Buka Shift
          </Button>
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive flex items-center gap-2 text-xs shrink-0">
          <IconAlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Two-Column POS Layout */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Product Catalog */}
        <div className="flex h-full min-h-0 flex-col lg:col-span-7 xl:col-span-8">
          <PosProductCatalog
            products={filteredProducts}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            cartQuantities={cartQuantities}
            isLoading={isLoading}
            onProductClick={handleProductCardClick}
          />
        </div>

        {/* Right: Current Order */}
        <div className="flex h-full min-h-0 flex-col lg:col-span-5 xl:col-span-4">
          <PosCart
            cart={cart}
            productImages={productImages}
            currentShift={currentShift}
            manualDiscount={manualDiscount}
            onManualDiscountChange={setManualDiscount}
            orderNotes={orderNotes}
            onOrderNotesChange={setOrderNotes}
            subtotal={subtotal}
            discountAmount={discountAmount}
            totalAmount={totalAmount}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onClearCart={clearCart}
            onCheckoutClick={() => setIsPaymentOpen(true)}
          />
        </div>
      </div>

      {/* Product Addon Customization Dialog */}
      <PosProductAddonDialog
        product={addonProduct}
        open={Boolean(addonProduct)}
        onOpenChange={(open) => !open && setAddonProduct(null)}
        onConfirm={(prod, selAddons, notes, qty) => {
          addToCart(prod, selAddons, notes, qty);
        }}
      />

      {/* Payment Modal */}
      <PosPaymentModal
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        totalAmount={totalAmount}
        initialPaymentMethod={paymentMethod}
        isSubmitting={isSubmitting}
        onConfirmPayment={processCheckout}
      />

      {/* Success Receipt Modal */}
      <PosReceiptModal
        open={isReceiptOpen}
        onOpenChange={setIsReceiptOpen}
        transaction={lastTransaction}
        receiptFields={receiptFields}
        onStartNewTransaction={startNewTransaction}
      />
    </div>
  );
}

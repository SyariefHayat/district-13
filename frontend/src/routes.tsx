import { createBrowserRouter } from "react-router";
import { LoginPage } from "./features/auth";
import { OverviewPage } from "./features/overview";
import {
  ProductPage,
  AddProductPage,
  EditProductPage,
  ProductDetailPage,
} from "./features/product";
import { AddonPage } from "./features/addons";
import {
  DiscountPage,
  AddDiscountPage,
  EditDiscountPage,
} from "./features/discounts";
import { SchedulePage, AddSchedulePage } from "./features/schedules";
import { UserPage, AddUserPage, EditUserPage } from "./features/users";
import {
  WarehousePage,
  WarehouseMovementsPage,
  WarehouseRestockPage,
} from "./features/warehouse";
import { SalesPage } from "./features/sales";
import {
  SalesReportPage,
  ShiftReportPage,
  CashReportPage,
  ProfitReportPage,
  CashierAuditPage,
  AuditLogPage,
} from "./features/reports";
import {
  PaymentPage,
  AddPaymentPage,
  EditPaymentPage,
} from "./features/payments";
import { CashierDashboardPage, CashierCashPage } from "./features/cashier";
import { PosPage } from "./features/pos";
import { AdminDashboardPage, ShiftManagementPage } from "./features/admin";
import { SettingsPage } from "./features/settings";
import { HelpPage } from "./features/help";
import { PrinterSpikePage } from "./features/printer-spike";
import NotificationsPage from "./features/notifications/pages/NotificationsPage";
import DashboardLayout from "./components/layouts/DashboardLayout";
import { RequireAuth } from "./context/RequireAuth";
import { RequireRole } from "./context/RequireRole";
import { ForbiddenPage } from "./components/ForbiddenPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LoginPage,
  },
  {
    path: "/printer-spike",
    Component: PrinterSpikePage,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: "/dashboard",
        Component: DashboardLayout,
        children: [
          // Common routes for all authenticated users
          { index: true, Component: OverviewPage },
          { path: "schedules", Component: SchedulePage },
          { path: "schedules/new", Component: AddSchedulePage },
          { path: "schedules/:id/edit", Component: AddSchedulePage },
          { path: "transactions", Component: SalesPage },
          { path: "sales", Component: SalesPage },
          { path: "printer-spike", Component: PrinterSpikePage },
          { path: "notifications", Component: NotificationsPage },
          { path: "help", Component: HelpPage },
          { path: "forbidden", Component: ForbiddenPage },

          // Cashier POS routes (Pemilik/Admin ditolak membuat transaksi - USR-006)
          {
            element: <RequireRole allowedRoles={["CASHIER"]} />,
            children: [
              { path: "pos", Component: PosPage },
              { path: "cashier/pos", Component: PosPage },
              { path: "cashier/cash", Component: CashierCashPage },
              { path: "cashier", Component: CashierDashboardPage },
            ],
          },

          // Owner-only routes (Laporan profit & Restock hanya untuk Pemilik)
          {
            element: <RequireRole allowedRoles={["OWNER"]} />,
            children: [
              { path: "profit", Component: ProfitReportPage },
              { path: "stocks/restock", Component: WarehouseRestockPage },
            ],
          },

          // Owner & Admin routes
          {
            element: <RequireRole allowedRoles={["OWNER", "ADMIN"]} />,
            children: [
              // Reports & Audits
              { path: "reports", Component: SalesReportPage },
              { path: "shifts", Component: ShiftReportPage },
              { path: "shifts/manage", Component: ShiftManagementPage },
              { path: "cash", Component: CashReportPage },
              { path: "cashiers", Component: CashierAuditPage },
              { path: "audits", Component: AuditLogPage },

              // Master Data & Management
              { path: "settings", Component: SettingsPage },
              { path: "users", Component: UserPage },
              { path: "users/new", Component: AddUserPage },
              { path: "users/:id/edit", Component: EditUserPage },
              { path: "products", Component: ProductPage },
              { path: "products/new", Component: AddProductPage },
              { path: "products/edit", Component: EditProductPage },
              { path: "products/:id/edit", Component: EditProductPage },
              { path: "products/:id", Component: ProductDetailPage },
              { path: "addons", Component: AddonPage },
              { path: "discounts", Component: DiscountPage },
              { path: "discounts/new", Component: AddDiscountPage },
              { path: "discounts/:id/edit", Component: EditDiscountPage },
              { path: "payments", Component: PaymentPage },
              { path: "payments/new", Component: AddPaymentPage },
              { path: "payments/:id/edit", Component: EditPaymentPage },

              // Inventory & Stocks
              { path: "stocks", Component: WarehousePage },
              { path: "stocks/movements", Component: WarehouseMovementsPage },
              { path: "warehouse", Component: WarehousePage },
              { path: "admin", Component: AdminDashboardPage },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: <div>Not Found</div> },
]);

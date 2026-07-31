import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";
import { sessionStore } from "../stores/session";
import useToken from "../composables/token";
import { isAdministratorGudang, isOutletRole } from "../helpers/roleAccess";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    name: "Login",
    meta: {
      isAuth: false,
    },
    component: () => import("../views/Login.vue"),
  },
  {
    path: "/dashboard",
    name: "Dashboard Administrator",
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () => import("../views/Administrator/Dashboard.vue"),
    beforeEnter: (to, _from) => {
      if (to.meta.isKasir) {
        return { name: "Outlet Dashboard" };
      }
      return;
    }
  },
  {
    path: "/product",
    name: "Product",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Product/Index.vue"),
  },
  {
    path: "/recap-sales",
    name: "Recap Sales",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/AdministratorGudang/recapGudang/Index.vue"),
  },
  {
    path: "/outlet/product",
    name: "Outlet Product",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/Product/Index.vue"),
  },
  {
    path: "/product-category",
    name: "Product Category",
    meta: {
      isAuth: true,
    },
    component: () =>
      import(
        "../views/AdministratorGudang/ProductCategory/ProductCategory.vue"
      ),
  },
  {
    path: "/product-unit",
    name: "Product Unit",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/AdministratorGudang/ProductUnit/Index.vue"),
  },
  {
    path: "/outlet-block",
    name: "Block",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Block/Index.vue"),
  },
  {
    path: "/inventory",
    name: "Inventory",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Stock/DataStock.vue"),
  },
  {
    path: "/outlet/inventory",
    name: "Outlet Inventory",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/Stock/DataStock.vue"),
  },
  {
    path: "/stock-opname/:id",
    name: "Stock Opname OutletId",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/outletStockOpname/Index.vue"),
  },
  {
    path: "/laba-rugi/:id",
    name: "Laba Rugi",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/labaRugi/Index.vue"),
  },
  {
    path: "/inventory",
    name: "Inventory",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Stock/DataStock.vue"),
  },
  {
    path: "/purchase",
    name: "Purchase",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Purchase/Index.vue"),
  },
  {
    path: "/outlet/purchase",
    name: "Outlet Purchase",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/Purchase/Index.vue"),
  },
  {
    path: "/outlet/purchase/store",
    name: "Outlet Purchase Store",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/Purchase/CreatePurchase.vue"),
  },
  {
    path: "/purchase-return",
    name: "Purchase Return",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PurchaseReturn/Index.vue"),
  },
  {
    path: "/outlet/purchase-return",
    name: "Outlet Purchase Return",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/PurchaseReturn/Index.vue"),
  },
  {
    path: "/purchase-return/store",
    name: "Store Purchase Return",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PurchaseReturn/StoreReturn.vue"),
  },
  {
    path: "/outlet/purchase-return/store",
    name: "Outlet Store Purchase Return",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/PurchaseReturn/StoreReturn.vue"),
  },
  {
    path: "/sales-return",
    name: "Sales Return",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/SalesReturn/Index.vue"),
  },
  {
    path: "/sale-return/store",
    name: "Store Sales Return",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/SalesReturn/StoreReturn.vue"),
  },
  {
    path: "/balance",
    name: "Balance",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Saldo/Index.vue"),
  },
  {
    path: "/balance-prisoner",
    name: "Balance Prisoner",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/SaldoWBP/Index.vue"),
  },
  {
    path: "/outlet/balance",
    name: "Outlet Balance",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/Saldo/Index.vue"),
  },
  {
    path: "/special-transaction",
    name: "Special Transaction",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/SpecialTransaction/Index.vue"),
  },
  {
    path: "/special-transaction/outlet",
    name: "Special Transaction Outlet",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/SpecialTransactionOutlet/Index.vue"),
  },
  {
    path: "/outlet/special-transaction",
    name: "Outlet Special Transaction",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/SpecialTransaction/Index.vue"),
  },
  {
    path: "/outlet/pembelian-kantin",
    name: "Outlet Pembelian Kantin",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/PembelianKantin/Index.vue"),
  },
  {
    path: "/outlet/pembelian-kantin/store",
    name: "Outlet Pembelian Kantin Store",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/PembelianKantin/StoreSales.vue"),
  },
  {
    path: "/outlet/pembelian-kantin/store/:id",
    name: "Outlet Pembelian Kantin Store Id",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/PembelianKantin/StoreSales.vue"),
  },
  {
    path: "/outlet/pembelian-kantin/retur/:id",
    name: "Outlet Pembelian Kantin Retur Id",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/PembelianKantin/StoreSalesRetur.vue"),
  },
  {
    path: "/pembelian-kantin",
    name: "Pembelian Kantin",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PembelianKantin/Index.vue"),
  },
  {
    path: "/pembelian-kantin/store",
    name: " Pembelian Kantin Store",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PembelianKantin/StoreSales.vue"),
  },
  {
    path: "/pembelian-kantin/store/:id",
    name: " Pembelian Kantin Store Id",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PembelianKantin/StoreSales.vue"),
  },
  {
    path: "/pembelian-kantin/retur/:id",
    name: " Pembelian Kantin Retur Id",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PembelianKantin/StoreSalesRetur.vue"),
  },

  {
    path: '/karyawan',
    name: 'Data Karyawan',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Karyawan/Index.vue'),
  },
  {
    path: '/karyawan/presence',
    name: 'Kehadiran Karyawan',
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () => import('../views/Administrator/AbsensiKaryawan/Index.vue'),
  },
  {
    path: '/karyawan/presence/add',
    name: 'Kehadiran Karyawan Add',
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () => import('../views/Administrator/AbsensiKaryawan/AddKehadiran.vue'),
  },
  {
    path: '/rekap-kehadiran-karyawan',
    name: 'Rekap Kehadiran Karyawan',
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () => import('../views/Administrator/AbsensiKaryawan/Index2.vue'),
  },
  {
    path: '/data-loan',
    name: 'Data Loan',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Loan/Index.vue'),
  },
  {
    path: '/outlet/data-loan',
    name: 'Outlet Data Loan',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/Loan/Index.vue'),
  },
  {
    path: '/data-kas',
    name: 'Data Kas',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Kas/Index.vue'),
  },
  {
    path: '/outlet/data-kas',
    name: 'Outlet Data Kas',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/Kas/Index.vue'),
  },
  {
    path: '/outlet/data-kas-finger',
    name: 'Outlet Data Kas Finger',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/Kas-Finger/Index.vue'),
  },
  {
    path: '/outlet/data-kas',
    name: 'Outlet Data Kas',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/Kas/Index.vue'),
  },
  {
    path: '/transfer-stock',
    name: 'Transfer Stock',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/AdministratorGudang/TransferStock/Index.vue'),
  },
  {
    path: '/tarik-stock',
    name: 'Tarik Stock',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/AdministratorGudang/TarikStock/Index.vue'),
  },
  {
    path: '/stock-opname',
    name: 'Stock Opname',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/AdministratorGudang/StockOpname/Index.vue'),
  },
  {
    path: '/stock-opname/create',
    name: 'Stock Opname Create',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/AdministratorGudang/StockOpname/StoreStock.vue'),
  },
  {
    path: '/stock-opname-outlet',
    name: 'Stock Opname Outlet Administrator',
    meta: {
      isAuth: true,
      roles: ['Administrator'],
    },
    component: () => import('../views/Administrator/StockOpnameOutlet/Index.vue'),
  },
  {
    path: '/penyesuaian-stock',
    name: 'Penyesuaian Stock Outlet',
    meta: {
      isAuth: true,
      roles: ['Administrator'],
    },
    component: () => import('../views/Administrator/PenyesuaianStock/Index.vue'),
  },
  {
    path: '/outlet/stock-opname',
    name: 'Outlet Stock Opname',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/StockOpname/Index.vue'),
  },
  {
    path: '/outlet/stock-opname/create',
    name: 'Outlet Stock Opname Create',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/StockOpname/StoreStock.vue'),
  },
  {
    path: '/out-stock',
    name: 'Out Stock',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/AdministratorGudang/OutStock/Index.vue'),
  },
  {
    path: '/setoran-harian',
    name: 'Setoran Harian',
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () => import('../views/AdministratorGudang/SetoranHarian/Index.vue'),
  },
  {
    path: '/setoran-harian-finger',
    name: 'Setoran Harian Finger',
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () => import('../views/AdministratorGudang/SetoranHarianEpas/Index.vue'),
  },
  {
    path: '/data-piutang',
    name: 'Data Piutang',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Piutang/Index.vue'),
  },
  {
    path: '/outlet/data-piutang',
    name: 'Outlet Data Piutang',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/Piutang/Index.vue'),
  },
  {
    path: '/outlet/data-piutang/:id',
    name: 'Outlet Data Piutang Id',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/PiutangId/Index.vue'),
  },
  {
    path: '/outlet/data-loan/:id',
    name: 'Outlet Data Hutang Id',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/LoanId/Index.vue'),
  },
  {
    path: '/outlet/data-kas/:id',
    name: 'Outlet Data Kas Id',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/KasId/Index.vue'),
  },
  // loan, kas

  {
    path: '/top-up',
    name: 'Top Up',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/TopUp/Index.vue'),
  },
  {
    path: '/top-up/add',
    name: 'Top Up Add',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/TopUp/AddTopUp.vue'),
  },
  {
    path: '/superadmin/top-up',
    name: 'Superadmin Top Up',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Superadmin/TopUp/Index.vue'),
  },
  {
    path: '/rekap-harian',
    name: 'Rekap Harian',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Superadmin/RekapHarian/Index.vue'),
  },
  {
    path: '/outlet/top-up',
    name: 'Outlet Top Up',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/TopUp/Index.vue'),
  },
  // Prisoner Top-Up (Saldo Top-up dengan Verifikasi Penanggung Jawab)
  {
    path: '/prisoner-topup/form',
    name: 'Prisoner Top-Up Form',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/PrisonerTopUp/FormTopUp.vue'),
  },
  {
    path: '/prisoner-topup/list',
    name: 'Prisoner Top-Up List',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/PrisonerTopUp/ListTopUp.vue'),
  },
  {
    path: '/prisoner-topup/verify',
    name: 'Prisoner Top-Up Verify',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/PrisonerTopUp/VerifyTopUp.vue'),
  },
  {
    path: '/withdraw',
    name: 'Withdraw',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Withdraw/Index.vue'),
  },
  {
    path: '/withdraw/add',
    name: 'Withdraw Add',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Withdraw/AddWithdraw.vue'),
  },
  {
    path: "/supplier",
    name: "Supplier",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Supplier/Index.vue"),
  },
  {
    path: "/outlet/supplier",
    name: "Outlet Supplier",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Kasir/Supplier/Index.vue"),
  },
  {
    path: "/bank",
    name: "Bank",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Bank.vue"),
  },
  {
    path: "/user",
    name: "User",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Pengguna/Index.vue"),
  },
  {
    path: "/user/store",
    name: "Store User",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Pengguna/StoreUser.vue"),
  },
  {
    path: "/motivasi",
    name: "Motivasi",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Motivasi/Index.vue"),
  },
  {
    path: "/purchase-history",
    name: "Purchase History",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/AdministratorGudang/PurchaseHistory/Index.vue"),
  },
  {
    path: "/purchase-edit/:id",
    name: "Purchase Edit",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/AdministratorGudang/PurchaseEdit/Index.vue"),
  },
  {
    path: "/purchase-payment",
    name: "Purchase Payment",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/AdministratorGudang/PurchasePayment/Index.vue"),
  },
  {
    path: "/sales",
    name: "Sales",
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () =>
      import("../views/AdministratorGudang/Sales/Index.vue"),
  },
  // http://localhost:3000/sales/INV-20250414-0001/print
  {
    path: "/sales/:id/print",
    name: "Sales Print",
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () =>
      import("../views/AdministratorGudang/Sales/Print.vue"),

  },
  {
    path: "/sales/:id/print-small",
    name: "Sales Print Small",
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () =>
      import("../views/AdministratorGudang/Sales/PrintKecil.vue"),

  },


  {
    path: "/outlet/sales",
    name: "Outlet Sale",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/Kasir/Sale/Index.vue"),
  },
  {
    path: "/outlet/sales-history",
    name: "Outlet Sale History",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/Kasir/Sale/DataPenjualan.vue"),
  },
  {
    path: "/outlet/sales-recap",
    name: "Outlet Sale Recap",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/Kasir/Sale/Recap.vue"),
  },
  {
    path: "/print-invoice/:id",
    name: "Outlet Sale Print",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/Kasir/Sale/Print.vue"),
  },
  {
    path: "/sales/store",
    name: "Sales Store",
    meta: {
      isAuth: true,
      administratorGudangAccess: true,
    },
    component: () =>
      import("../views/AdministratorGudang/Sales/StoreSales.vue"),
  },
  {
    path: "/outlet/sales-return",
    name: "Outlet Sales Return",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/Kasir/Sale/SalesReturn.vue"),
  },
  {
    path: "/outlet/sales-return/store",
    name: "Outlet Sales Return Store",
    meta: {
      isAuth: true,
    },
    component: () =>
      import("../views/Kasir/Sale/StoreReturn.vue"),
  },
  {
    path: "/napi",
    name: "Prisoner",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Prisoner/Index.vue"),
  },
  {
    path: "/napi/store",
    name: "Store Prisoner",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/Prisoner/StorePrisoner.vue"),
  },
  {
    path: "/outlet",
    name: "Outlet",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Outlet/Index.vue"),
  },
  {
    path: "/kantin",
    name: "Kantin",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/Kantin/Index.vue"),
  },
  // 404
  {
    path: "/:pathMatch(.*)*",
    name: "NotFound",
    component: () => import("../views/NotFound.vue"),
  },
  {
    path: '/outlet/dashboard',
    name: 'Outlet Dashboard',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/Dashboard/Index.vue'),
  },
  {
    path: '/outlet/special-order',
    name: 'Outlet Special Order',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Kasir/SpecialOrder/Index.vue'),
  },
  {
    path: "/recap-outlet",
    name: "Recap Outlet",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/PenjualanWarung/DataPenjualan.vue"),
  },
  {
    path: "/stock-branch",
    name: "Stok Cabang",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/StokCabang/DataStock.vue"),
  },
  {
    path: "/post-transaction",
    name: "Post Transaction",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/PostedTransaction/Index.vue"),
  },
  {
    path: "/post-transaction/:id",
    name: "Post Transaction Detail",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/PostedTransaction/StoreTransaction.vue"),
  },
  {
    path: "/buku-bank",
    name: "Buku Bank",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Administrator/BukuBank/Index.vue"),
  },
  {
    path: "/analisis-stok",
    name: "Analisis Stok",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/AdministratorGudang/analisisStock/Index.vue"),
  },
  // supervisor/kinerja-gudang
  {
    path: "/supervisor/kinerja-gudang",
    name: "Kinerja Gudang",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Supervisor/LaporanKinerjaGudang/Index.vue"),
  },
  {
    path: "/supervisor/kinerja-kantin",
    name: "Kinerja Kantin",
    meta: {
      isAuth: true,
    },
    component: () => import("../views/Supervisor/LaporanKinerjaKantin/Index.vue"),
  },
  {
    path: '/supervisor/rekap',
    name: 'Rekap Supervisor',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Supervisor/LaporanKinerjaKantin/Rekap.vue'),
  },
  {
    path: '/full-finger-days',
    name: 'Full Finger Days',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/FullFingerDays/Index.vue'),
  },
  {
    path: '/laba-rugi-insights',
    name: 'Laba Rugi Insights',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/LabaRugiInsights/Index.vue'),
  },
  {
    path: '/neraca',
    name: 'Neraca',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/Neraca/Index.vue'),
  },
  {
    path: '/activity-logs',
    name: 'Activity Logs',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/Administrator/ActivityLog/Index.vue'),
  },
  {
    path: '/riwayat-stok',
    name: 'Riwayat Stok Harian',
    meta: {
      isAuth: true,
    },
    component: () => import('../views/AdministratorGudang/RiwayatStok/Index.vue'),
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach(async (to, _from, next) => {
  const session = sessionStore();
  const { decodeToken } = useToken();
  const token = localStorage.getItem("token");

  if (!token && to.meta.isAuth) {
    next({ name: "Login" });
  } else {
    if (session.isNull()) {
      await decodeToken();
    }

    if (isOutletRole(session.active_role?.name)) {
      to.meta.isKasir = true;
    }

    if (
      localStorage.getItem("token") &&
      isAdministratorGudang(session.active_role?.name) &&
      !to.meta.administratorGudangAccess
    ) {
      next({ name: "Dashboard Administrator" });
      return;
    }

    const allowedRoles = to.meta.roles as string[] | undefined;
    if (
      localStorage.getItem("token") &&
      allowedRoles?.length &&
      !allowedRoles.includes(session.active_role?.name || "")
    ) {
      next({ name: "Dashboard Administrator" });
      return;
    }

    if (to.name === "Login" && session.user) {
      if (isOutletRole(session.active_role?.name)) {
        next({ name: "Outlet Dashboard" });
      } else {
        next({ name: "Dashboard Administrator" });
      }
      return;
    }
    next();
  }
});

export default router;

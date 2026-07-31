<template>
    <div class="sidebar" id="sidebar">
        <!-- Logo -->
        <div class="sidebar-logo">
            <RouterLink to="/dashboard" class="logo logo-normal">
                <div class="d-flex align-items-center gap-2">
                    <img src="/assets/img/logo-app.png" alt="Img" style="width: 40px;">
                    <span class="logo-text fw-bold fs-20" style="font-family: Arial, Helvetica, sans-serif;">PRIMKO
                        <strong class="text-primary">POS</strong></span>
                </div>
            </RouterLink>
            <RouterLink to="/dashboard" class="logo logo-white">
                <img src="/assets/img/logo-app.png" alt="Img">
            </RouterLink>
            <RouterLink to="/dashboard" class="logo-small">
                <img src="/assets/img/logo-app.png" alt="Img" style="width: 50px;">
            </RouterLink>
            <button type="button" class="border-0" id="toggle_btn" @click="toggleSidebar" @mouseover="toggleMouseOver">
                <i data-feather="chevrons-left" class="feather-16"></i>
            </button>
        </div>
        <!-- /Logo -->
        <div class="modern-profile p-3 pb-0">
            <div class="text-center rounded bg-light p-3 mb-4 user-profile">
                <div class="avatar avatar-lg online mb-3">
                    <img src="/assets/img/customer/customer15.jpg" alt="Img" class="img-fluid rounded-circle">
                </div>
                <h6 class="fs-14 fw-bold mb-1">Adrian Herman</h6>
                <p class="fs-12 mb-0">System Admin</p>
            </div>
            <div class="sidebar-nav mb-3">
                <ul class="nav nav-tabs nav-tabs-solid nav-tabs-rounded nav-justified bg-transparent" role="tablist">
                    <li class="nav-item"><a class="nav-link active border-0" href="#">Menu</a></li>
                    <li class="nav-item"><a class="nav-link border-0" href="chat.html">Chats</a></li>
                    <li class="nav-item"><a class="nav-link border-0" href="email.html">Inbox</a></li>
                </ul>
            </div>
        </div>
        <div class="sidebar-header p-3 pb-0 pt-2">
            <div class="text-center rounded bg-light p-2 mb-4 sidebar-profile d-flex align-items-center">
                <div class="avatar avatar-md onlin">
                    <img src="/assets/img/customer/customer15.jpg" alt="Img" class="img-fluid rounded-circle">
                </div>
                <div class="text-start sidebar-profile-info ms-2">
                    <h6 class="fs-14 fw-bold mb-1">Adrian Herman</h6>
                    <p class="fs-12">System Admin</p>
                </div>
            </div>
            <div class="d-flex align-items-center justify-content-between menu-item mb-3">
                <div>
                    <a href="index.html" class="btn btn-sm btn-icon bg-light">
                        <i class="ti ti-layout-grid-remove"></i>
                    </a>
                </div>
                <div>
                    <a href="chat.html" class="btn btn-sm btn-icon bg-light">
                        <i class="ti ti-brand-hipchat"></i>
                    </a>
                </div>
                <div>
                    <a href="email.html" class="btn btn-sm btn-icon bg-light position-relative">
                        <i class="ti ti-message"></i>
                    </a>
                </div>
                <div class="notification-item">
                    <a href="activities.html" class="btn btn-sm btn-icon bg-light position-relative">
                        <i class="ti ti-bell"></i>
                        <span class="notification-status-dot"></span>
                    </a>
                </div>
                <div class="me-0">
                    <a href="general-settings.html" class="btn btn-sm btn-icon bg-light">
                        <i class="ti ti-settings"></i>
                    </a>
                </div>
            </div>
        </div>
        <div class="sidebar-inner slimscroll">
            <div id="sidebar-menu" class="sidebar-menu">
                <ul v-if="isWarehouseAdministrator">
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Main</h6>
                        <ul>
                            <li :class="$route.path === '/dashboard' ? 'active' : ''">
                                <RouterLink to="/dashboard">
                                    <i class="ti ti-layout-grid fs-16 me-2"></i>
                                    <span>Dashboard</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Transaksi</h6>
                        <ul>
                            <li :class="$route.path.startsWith('/sales') ? 'active' : ''">
                                <RouterLink to="/sales">
                                    <i class="ti ti-cash-register fs-16 me-2"></i>
                                    <span>Transfer Barang</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Setoran</h6>
                        <ul>
                            <li :class="$route.path === '/setoran-harian-finger' ? 'active' : ''">
                                <RouterLink to="/setoran-harian-finger">
                                    <i class="ti ti-fingerprint fs-16 me-2"></i>
                                    <span>Setoran Finger</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/setoran-harian' ? 'active' : ''">
                                <RouterLink to="/setoran-harian">
                                    <i class="ti ti-credit-card-refund fs-16 me-2"></i>
                                    <span>Setoran Harian Cabang</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Kehadiran</h6>
                        <ul>
                            <li :class="$route.path === '/karyawan/presence' ? 'active' : ''">
                                <RouterLink to="/karyawan/presence">
                                    <i class="ti ti-user-check fs-16 me-2"></i>
                                    <span>Kehadiran Karyawan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/rekap-kehadiran-karyawan' ? 'active' : ''">
                                <RouterLink to="/rekap-kehadiran-karyawan">
                                    <i class="ti ti-report fs-16 me-2"></i>
                                    <span>Rekap Kehadiran Karyawan</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                </ul>
                <ul v-else>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Main</h6>
                        <ul>
                            <li :class="$route.path === '/dashboard' ? 'active' : ''">
                                <RouterLink to="/dashboard">
                                    <i class="ti ti-layout-grid fs-16 me-2"></i>
                                    <span>Dashboard</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Transaksi</h6>
                        <ul>
                            <li :class="$route.path === '/sales' || $route.path === '/sales/store' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Gudang', 'Supervisor')">
                                <RouterLink to="/sales">
                                    <i class="ti ti-cash-register fs-16 me-2"></i>
                                    <span>Transfer Barang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/pembelian-kantin' ? 'active' : ''">
                                <RouterLink to="/pembelian-kantin">
                                    <i class="ti ti-scoreboard fs-16 me-2"></i>
                                    <span>
                                        Pembelian Kantin
                                    </span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/top-up' ? 'active' : ''">
                                <RouterLink to="/top-up">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
                                        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                        stroke-linejoin="round"
                                        class="icon icon-tabler icons-tabler-outline icon-tabler-cash-plus">
                                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                                        <path d="M7 15h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v3" />
                                        <path d="M12 19h-4a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v2.5" />
                                        <path d="M12 14a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
                                        <path d="M16 19h6" />
                                        <path d="M19 16v6" />
                                    </svg>
                                    <span>Topup Saldo</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/superadmin/top-up' ? 'active' : ''"
                                v-if="session.user?.username === 'Super Administrator'">
                                <RouterLink to="/superadmin/top-up">
                                    <i class="ti ti-shield-check fs-16 me-2"></i>
                                    <span>Monitoring Topup</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/rekap-harian' ? 'active' : ''">
                                <RouterLink to="/rekap-harian">
                                    <i class="ti ti-report-analytics fs-16 me-2"></i>
                                    <span>Rekap Harian</span>
                                </RouterLink>
                            </li>

                            <!-- Prisoner Top-Up (Saldo dengan Verifikasi) -->
                            <li :class="$route.path === '/prisoner-topup/form' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/prisoner-topup/form">
                                    <i class="ti ti-user-dollar fs-16 me-2"></i>
                                    <span>Top-Up Saldo WBP</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/prisoner-topup/verify' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/prisoner-topup/verify">
                                    <i class="ti ti-fingerprint fs-16 me-2"></i>
                                    <span>Verifikasi Top-Up</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/prisoner-topup/list' ? 'active' : ''"
                                v-if="hasActiveRole('Superadministrator', 'Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/prisoner-topup/list">
                                    <i class="ti ti-list-check fs-16 me-2"></i>
                                    <span>Monitoring Top-Up WBP</span>
                                </RouterLink>
                            </li>

                            <li :class="$route.path === '/withdraw' || $route.path === '/withdraw/add' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/withdraw">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
                                        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                        stroke-linejoin="round"
                                        class="icon icon-tabler icons-tabler-outline icon-tabler-cash-move">
                                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                                        <path d="M7 15h-3a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v3" />
                                        <path d="M12 19h-4a1 1 0 0 1 -1 -1v-8a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v2.5" />
                                        <path d="M15.92 13.437a2 2 0 1 0 -2.472 2.486" />
                                        <path d="M16 19h6" />
                                        <path d="M19 16l3 3l-3 3" />
                                    </svg>
                                    <span>Debit Kartu</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/post-transaction' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/post-transaction">
                                    <i class="ti ti-nfc fs-16 me-2"></i>
                                    <span>Post Transaksi</span>
                                </RouterLink>
                            </li>
                            <!-- balance prisoner -->
                            <li :class="$route.path === '/balance-prisoner' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan', 'Supervisor')">
                                <RouterLink to="/balance-prisoner">
                                    <i class="ti ti-cards fs-16 me-2"></i>
                                    <span>Saldo WBP</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/buku-bank' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/buku-bank">
                                    <i class="ti ti-wallet fs-16 me-2"></i>
                                    <span>Buku Bank</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/recap-sales' ? 'active' : ''">
                                <RouterLink to="/recap-sales">
                                    <i class="ti ti-graph fs-16 me-2"></i>
                                    <span>Rekap Penjualan Gudang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/recap-outlet' ? 'active' : ''">
                                <RouterLink to="/recap-outlet">
                                    <i class="ti ti-sort-ascending-shapes fs-16 me-2"></i>
                                    <span>Rekap Penjualan Warung</span>
                                </RouterLink>
                            </li>
                            <li class="submenu" v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <a href="javascript:void(0);"
                                    :class="{ 'subdrop active': $route.path.startsWith('/laba-rugi') }">
                                    <i class="ti ti-sticker fs-16 me-2"></i><span>Laba Rugi Penjualan</span><span
                                        class="menu-arrow"></span></a>
                                <ul>
                                    <li v-for="item in outlets" :key="item.id"
                                        :class="$route.path === '/laba-rugi/' + item.id ? 'active' : ''">
                                        <RouterLink :to="'/laba-rugi/' + item.id">
                                            <span>{{ item.name }}</span>
                                        </RouterLink>
                                    </li>
                                </ul>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open"
                        v-if="hasActiveRole('Administrator', 'Administrator Gudang', 'Supervisor')">
                        <h6 class="submenu-hdr">Pembelian</h6>
                        <ul>
                            <li
                                :class="$route.path === '/purchase-history' || $route.path === '/purchase' ? 'active' : ''">
                                <RouterLink to="/purchase-history">
                                    <i class="ti ti-files fs-16 me-2"></i>
                                    <span>Pembelian ke Supplier</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/purchase-payment' ? 'active' : ''">
                                <RouterLink to="/purchase-payment">
                                    <i class="ti ti-basket-bolt fs-16 me-2"></i>
                                    <span>Bayar Hutang Pembelian</span>
                                </RouterLink>
                            </li>
                            <!-- jika di awali purchase-return -->
                            <li :class="$route.path.startsWith('/purchase-return') ? 'active' : ''">
                                <RouterLink to="/purchase-return">
                                    <i class="ti ti-rewind-backward-5 fs-16 me-2"></i>
                                    <span>Retur Pembelian</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/supplier' ? 'active' : ''">
                                <RouterLink to="/supplier" v-if="hasActiveRole('Administrator', 'Administrator Gudang')">
                                    <i class="ti ti-users-group fs-16 me-2"></i>
                                    <span>Supplier</span>
                                </RouterLink>
                            </li>

                        </ul>
                    </li>
                    <li class="submenu-open"
                        v-if="hasActiveRole('Administrator', 'Administrator Gudang')">
                        <h6 class="submenu-hdr">Produk</h6>
                        <ul>
                            <li :class="$route.path === '/product' ? 'active' : ''">
                                <RouterLink to="/product">
                                    <i class="ti ti-box fs-16 me-2"></i>
                                    <span>Data Produk</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/product-category' ? 'active' : ''">
                                <RouterLink to="/product-category">
                                    <i class="ti ti-list-details fs-16 me-2"></i>
                                    <span>Kategori Produk</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/product-unit' ? 'active' : ''">
                                <RouterLink to="/product-unit">
                                    <i class="ti ti-brand-unity fs-16 me-2"></i>
                                    <span>Satuan Produk</span>
                                </RouterLink>
                            </li>

                        </ul>
                    </li>
                    <li class="submenu-open"
                        v-if="hasActiveRole('Administrator', 'Administrator Gudang', 'Supervisor')">
                        <h6 class="submenu-hdr">Stok</h6>
                        <ul>
                            <li :class="$route.path === '/inventory' ? 'active' : ''">
                                <RouterLink to="/inventory">
                                    <i class="ti ti-stack-3 fs-16 me-2"></i>
                                    <span>Data Stok Gudang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/analisis-stok' ? 'active' : ''">
                                <RouterLink to="/analisis-stok">
                                    <i class="ti ti-chart-pie-2 fs-16 me-2"></i>
                                    <span>Analisis Stok</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/transfer-stock' ? 'active' : ''">
                                <RouterLink to="/transfer-stock">
                                    <i class="ti ti-stack-push fs-16 me-2"></i>
                                    <span>Transfer Stok</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/tarik-stock' ? 'active' : ''">
                                <RouterLink to="/tarik-stock">
                                    <i class="ti ti-stack-pop fs-16 me-2"></i>
                                    <span>Tarik Stok Cabang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/stock-opname' ? 'active' : ''">
                                <RouterLink to="/stock-opname">
                                    <i class="ti ti-notebook fs-20 me-2"></i>
                                    <span>Stok Opname</span>
                                </RouterLink>
                            </li>
                            <li class="submenu">
                                <a href="javascript:void(0);"
                                    :class="{ 'subdrop active': $route.path.startsWith('/stock-opname/') }">
                                    <i class="ti ti-sticker fs-16 me-2"></i><span>SO Cabang</span><span
                                        class="menu-arrow"></span></a>
                                <ul>
                                    <li v-for="item in outlets" :key="item.id"
                                        :class="$route.path === '/stock-opname/' + item.id ? 'active' : ''">
                                        <RouterLink :to="'/stock-opname/' + item.id">
                                            <span>{{ item.name }}</span>
                                        </RouterLink>
                                    </li>
                                </ul>
                            </li>
                            <li
                                v-if="hasActiveRole('Administrator')"
                                :class="$route.path === '/stock-opname-outlet' ? 'active' : ''"
                            >
                                <RouterLink to="/stock-opname-outlet">
                                    <i class="ti ti-clipboard-data fs-16 me-2"></i>
                                    <span>Stock Opname Outlet</span>
                                </RouterLink>
                            </li>
                            <li
                                v-if="hasActiveRole('Administrator')"
                                :class="$route.path === '/penyesuaian-stock' ? 'active' : ''"
                            >
                                <RouterLink to="/penyesuaian-stock">
                                    <i class="ti ti-adjustments-check fs-16 me-2"></i>
                                    <span>Penyesuaian Stock</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/out-stock' ? 'active' : ''">
                                <RouterLink to="/out-stock">
                                    <i class="ti ti-trending-up-2 fs-16 me-1"></i>
                                    <span>Stok Keluar</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/stock-branch' ? 'active' : ''">
                                <RouterLink to="/stock-branch">
                                    <i class="ti ti-brand-stocktwits fs-16 me-1"></i>
                                    <span>Stok Cabang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/riwayat-stok' ? 'active' : ''">
                                <RouterLink to="/riwayat-stok">
                                    <i class="ti ti-history fs-16 me-2"></i>
                                    <span>Riwayat Stok Harian</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>

                    <li class="submenu-open"
                        v-if="hasActiveRole('Administrator', 'Administrator Keuangan', 'Supervisor')">
                        <h6 class="submenu-hdr">Keuangan</h6>
                        <ul>
                            <li :class="$route.path === '/balance' ? 'active' : ''">
                                <RouterLink to="/balance">
                                    <i class="ti ti-cash fs-16 me-2"></i>
                                    <span>Akun Saldo</span>
                                </RouterLink>
                            </li>
                            <li class="submenu">
                                <!-- subdrop active when route.startWith special-transaction -->

                                <a href="javascript:void(0);"
                                    :class="{ 'active subdrop': $route.path.startsWith('/special-transaction') }">
                                    <i class="ti ti-arrows-transfer-up-down fs-16 me-2"></i>
                                    <span>Transaksi Khusus</span>
                                    <span class="menu-arrow"></span>
                                </a>
                                <ul>
                                    <li :class="$route.path === '/special-transaction' ? 'active' : ''">
                                        <RouterLink to="/special-transaction">
                                            <span>Gudang</span>
                                        </RouterLink>
                                    </li>
                                    <li :class="$route.path === '/special-transaction/outlet' ? 'active' : ''">
                                        <RouterLink to="/special-transaction/outlet">
                                            <span>Cabang</span>
                                        </RouterLink>
                                    </li>
                                </ul>
                            </li>
                            <li :class="$route.path === '/setoran-harian' ? 'active' : ''">
                                <RouterLink to="/setoran-harian">
                                    <i class="ti ti-credit-card-refund fs-16 me-2"></i>
                                    <span>Setoran Harian Cabang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/setoran-harian-finger' ? 'active' : ''">
                                <RouterLink to="/setoran-harian-finger">
                                    <i class="ti ti-fingerprint fs-16 me-2"></i>
                                    <span>Setoran Finger</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/data-kas' ? 'active' : ''">
                                <RouterLink to="/data-kas">
                                    <i class="ti ti-credit-card fs-16 me-2"></i>
                                    <span>Data Kas</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/data-loan' ? 'active' : ''">
                                <RouterLink to="/data-loan">
                                    <i class="ti ti-replace fs-16 me-2"></i>
                                    <span>Data Hutang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/data-piutang' ? 'active' : ''">
                                <RouterLink to="/data-piutang">
                                    <i class="ti ti-arrow-merge-both fs-16 me-2"></i>
                                    <span>Data Piutang</span>
                                </RouterLink>
                            </li>
                            <li class="submenu">
                                <a href="javascript:void(0);"
                                    :class="{ 'subdrop active': $route.path.startsWith('/outlet/data-kas/') }">
                                    <i class="ti ti-credit-card fs-16 me-2"></i><span>Kas Cabang</span><span
                                        class="menu-arrow"></span></a>
                                <ul>
                                    <li v-for="item in outlets" :key="item.id"
                                        :class="$route.path === '/outlet/data-kas/' + item.id ? 'active' : ''">
                                        <RouterLink :to="'/outlet/data-kas/' + item.id">
                                            <span>{{ item.name }}</span>
                                        </RouterLink>
                                    </li>
                                </ul>
                            </li>
                            <!-- buat untuk hutang cabang -->
                            <li class="submenu">
                                <a href="javascript:void(0);"
                                    :class="{ 'subdrop active': $route.path.startsWith('/outlet/data-loan/') }">
                                    <i class="ti ti-replace fs-16 me-2"></i><span>Hutang Cabang</span><span
                                        class="menu-arrow"></span></a>
                                <ul>
                                    <li v-for="item in outlets" :key="item.id"
                                        :class="$route.path === '/outlet/data-loan/' + item.id ? 'active' : ''">
                                        <RouterLink :to="'/outlet/data-loan/' + item.id">
                                            <span>{{ item.name }}</span>
                                        </RouterLink>
                                    </li>
                                </ul>
                            </li>
                            <!-- buat untuk piutang cabang -->
                            <li class="submenu">
                                <a href="javascript:void(0);"
                                    :class="{ 'subdrop active': $route.path.startsWith('/outlet/data-piutang/') }">
                                    <i class="ti ti-arrow-merge-both fs-16 me-2"></i><span>Piutang Cabang</span><span
                                        class="menu-arrow"></span></a>
                                <ul>
                                    <li v-for="item in outlets" :key="item.id"
                                        :class="$route.path === '/outlet/data-piutang/' + item.id ? 'active' : ''">
                                        <RouterLink :to="'/outlet/data-piutang/' + item.id">
                                            <span>{{ item.name }}</span>
                                        </RouterLink>
                                    </li>
                                </ul>
                            </li>
                        </ul>
                    </li>
                  
                    <li class="submenu-open" v-if="hasActiveRole('Administrator', 'Administrator Keuangan', 'Administrator Gudang')">
                        <h6 class="submenu-hdr" v-if="hasActiveRole('Administrator', 'Administrator Keuangan', 'Administrator Gudang')">Data Master</h6>
                        <ul>
                            <li :class="$route.path === '/user' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/user">
                                    <i class="ti ti-users fs-16 me-2"></i>
                                    <span>Pengguna</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/motivasi' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Gudang')">
                                <RouterLink to="/motivasi">
                                    <i class="ti ti-message-2 fs-16 me-2"></i>
                                    <span>Kata Motivasi</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/karyawan' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/karyawan">
                                    <i class="ti ti-user-scan fs-16 me-2"></i>
                                    <span>Karyawan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/karyawan/presence' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Gudang')">
                                <RouterLink to="/karyawan/presence">
                                    <i class="ti ti-user-check fs-16 me-2"></i>
                                    <span>Kehadiran Karyawan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/rekap-kehadiran-karyawan' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Gudang')">
                                <RouterLink to="/rekap-kehadiran-karyawan">
                                    <i class="ti ti-report fs-16 me-2"></i>
                                    <span>Rekap Kehadiran Karyawan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/napi' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator', 'Administrator Keuangan')">
                                <RouterLink to="/napi">
                                    <i class="ti ti-user-shield fs-16 me-2"></i>
                                    <span>Member</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/bank' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/bank">
                                    <i class="ti ti-wallet fs-16 me-2"></i>
                                    <span>Data Bank</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet-block' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/outlet-block">
                                    <i class="ti ti-layout-grid fs-16 me-2"></i>
                                    <span>Data Blok Cabang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/outlet">
                                    <i class="ti ti-route fs-16 me-2"></i>
                                    <span>Data Cabang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/kantin' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/kantin">
                                    <i class="ti ti-building-warehouse fs-16 me-2"></i>
                                    <span>Data Kantin</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/full-finger-days' ? 'active' : ''"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/full-finger-days">
                                    <i class="ti ti-fingerprint fs-16 me-2"></i>
                                    <span>Full Finger Days</span>
                                </RouterLink>
                            </li>

                        </ul>
                    </li>


             
                    

                      <li class="submenu-open">
                        <h6 class="submenu-hdr">Laporan</h6>
                        <ul>
                            <li class="submenu" :class="{ active: $route.path === '/supervisor/kinerja-gudang' }">
                                <RouterLink to="/supervisor/kinerja-gudang">
                                    <i class="ti ti-chart-bar fs-16 me-2"></i>
                                    <span>
                                        Laporan Kinerja Gudang
                                    </span>
                                </RouterLink>
                            </li>
                            <li class="submenu" :class="{ active: $route.path === '/supervisor/kinerja-kantin' }">
                                <RouterLink to="/supervisor/kinerja-kantin">
                                    <i class="ti ti-chart-bar fs-16 me-2"></i>
                                    <span>
                                        Laporan Kinerja Kantin
                                    </span>
                                </RouterLink>
                            </li>
                            <li class="submenu" :class="{ active: $route.path === '/supervisor/rekap' }">
                                <RouterLink to="/supervisor/rekap">
                                    <i class="ti ti-report fs-16 me-2"></i>
                                    <span>
                                        Rekap
                                    </span>
                                </RouterLink>
                            </li>
                            <li class="submenu" :class="{ active: $route.path === '/laba-rugi-insights' }">
                                <RouterLink to="/laba-rugi-insights">
                                    <i class="ti ti-chart-dots-2 fs-16 me-2"></i>
                                    <span>
                                        Laba Rugi & Insights
                                    </span>
                                </RouterLink>
                            </li>
                            <li class="submenu" :class="{ active: $route.path === '/neraca' }">
                                <RouterLink to="/neraca">
                                    <i class="ti ti-report-money fs-16 me-2"></i>
                                    <span>
                                        Neraca
                                    </span>
                                </RouterLink>
                            </li>

                            <li class="submenu" :class="{ active: $route.path === '/activity-logs' }"
                                v-if="hasActiveRole('Administrator')">
                                <RouterLink to="/activity-logs">
                                    <i class="ti ti-history fs-16 me-2"></i>
                                    <span>
                                        Activity Log
                                    </span>
                                </RouterLink>
                            </li>
                           
                        </ul>
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { sessionStore } from '../../stores/session';
import { computed, onMounted, ref } from 'vue';
import useAPI from '../../composables/api';
import { isAdministratorGudang } from '../../helpers/roleAccess';

declare const $: any;

const session = sessionStore();
const hasActiveRole = (...roleNames: string[]) =>
    roleNames.includes(session.active_role?.name ?? '');
const isWarehouseAdministrator = computed(() =>
    isAdministratorGudang(session.active_role?.name)
);

const toggleSidebar = () => {
    if ($('body').hasClass('mini-sidebar')) {
        $('body').removeClass('mini-sidebar');
        $(this).addClass('active');
        $('.subdrop + ul');
        localStorage.setItem('screenModeNightTokenState', 'night');
        setTimeout(function () {
            $("body").removeClass("mini-sidebar");
            $(".sidebar-logo").addClass("active");
        }, 100);
        // buat logo-text hilang
    } else {
        $('body').addClass('mini-sidebar');
        $(this).removeClass('active');
        $('.subdrop + ul');
        localStorage.removeItem('screenModeNightTokenState');
        localStorage.removeItem('night');
        setTimeout(function () {
            $("body").addClass("mini-sidebar");
            $(".sidebar-logo").removeClass("active");
        }, 100);
    }
}

const toggleMouseOver = () => {
    $(document).on('mouseover', function (e: Event) {
        e.stopPropagation();
        if ($('body').hasClass('mini-sidebar') && $('#toggle_btn').is(':visible')) {
            var targ = $(e.target).closest('.sidebar, .header-left').length;
            if (targ) {
                $('body').addClass('expand-menu');
                $('.subdrop + ul').slideDown();
            } else {
                $('body').removeClass('expand-menu');
                $('.subdrop + ul').slideUp();
            }
            return false;
        }
    });
}

const outlets = ref<any>([]);
const { getResource } = useAPI();
const getOutlet = async () => {
    const response = await getResource('/outlet?type=all&limit=100000', true);
    outlets.value = response?.data?.data;
}

onMounted(async () => {
    if (!isWarehouseAdministrator.value) {
        await getOutlet();
    }
});
</script>

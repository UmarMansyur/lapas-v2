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
                <ul>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Main</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/dashboard' ? 'active' : ''">
                                <RouterLink to="/outlet/dashboard">
                                    <i class="ti ti-layout-grid fs-16 me-2"></i>
                                    <span>Dashboard</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Transaksi</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/sales' ? 'active' : ''">
                                <RouterLink to="/outlet/sales">
                                    <i class="ti ti-cash-register fs-16 me-2"></i>
                                    <span>Penjualan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/sales-history' ? 'active' : ''">
                                <RouterLink to="/outlet/sales-history">
                                    <i class="ti ti-file fs-16 me-2"></i>
                                    <span>Data Penjualan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/sales-recap' ? 'active' : ''">
                                <RouterLink to="/outlet/sales-recap">
                                    <i class="ti ti-files fs-16 me-2"></i>
                                    <span>Rekap Penjualan</span>
                                </RouterLink>
                            </li>
                            <li
                                :class="$route.path.startsWith('/outlet/sales-return') || $route.path === '/sale-return/store' ? 'active' : ''">
                                <RouterLink to="/outlet/sales-return">
                                    <i class="ti ti-receipt-refund fs-16 me-2"></i>
                                    <span>Retur Penjualan</span>
                                </RouterLink>
                            </li>

                            <!-- <li :class="$route.path === '/outlet/top-up' ? 'active' : ''">
                                <RouterLink to="/outlet/top-up">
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
                            </li> -->
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Stok</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/inventory' ? 'active' : ''">
                                <RouterLink to="/outlet/inventory">
                                    <i class="ti ti-stack-3 fs-16 me-2"></i>
                                    <span>Data Stok Produk</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path.startsWith('/outlet/stock-opname') ? 'active' : ''">
                                <RouterLink to="/outlet/stock-opname">
                                    <i class="ti ti-clipboard-check fs-16 me-2"></i>
                                    <span>Stock Opname</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Data Kas</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/data-kas' ? 'active' : ''">
                                <RouterLink to="/outlet/data-kas">
                                    <i class="ti ti-credit-card fs-16 me-2"></i>
                                    <span>Penjualan</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/data-kas-finger' ? 'active' : ''">
                                <RouterLink to="/outlet/data-kas-finger">
                                    <i class="ti ti-fingerprint fs-16 me-2"></i>
                                    <span style="font-size: 14px;">Penjualan (Finger)</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li>


                    <!-- <h6 class="submenu-hdr">Pembelian</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/purchase' ? 'active' : ''">
                                <RouterLink to="/outlet/purchase">
                                    <i class="ti ti-files fs-16 me-2"></i>
                                    <span>Data Pembelian</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path.startsWith('/outlet/purchase-return') ? 'active' : ''">
                                <RouterLink to="/outlet/purchase-return">
                                    <i class="ti ti-rewind-backward-5 fs-16 me-2"></i>
                                    <span>Retur Pembelian</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/supplier' ? 'active' : ''">
                                <RouterLink to="/outlet/supplier">
                                    <i class="ti ti-users-group fs-16 me-2"></i>
                                    <span>Supplier</span>
                                </RouterLink>
                            </li>

                        </ul> -->
                    <!-- </li>
                    <li class="submenu-open">
                        <h6 class="submenu-hdr">Produk</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/product' ? 'active' : ''">
                                <RouterLink to="/outlet/product">
                                    <i class="ti ti-box fs-16 me-2"></i>
                                    <span>Data Produk</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/inventory' ? 'active' : ''">
                                <RouterLink to="/outlet/inventory">
                                    <i class="ti ti-stack-3 fs-16 me-2"></i>
                                    <span>Data Stok Produk</span>
                                </RouterLink>
                            </li>
                           
                            <li :class="$route.path === '/outlet/stock-opname' ? 'active' : ''">
                                <RouterLink to="/outlet/stock-opname">
                                    <i class="ti ti-blocks fs-20 me-2"></i>
                                    <span>Stok Opname</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li> -->
                    <!-- <li class="submenu-open">
                        <h6 class="submenu-hdr">Keuangan</h6>
                        <ul>
                            <li :class="$route.path === '/outlet/balance' ? 'active' : ''">
                                <RouterLink to="/outlet/balance">
                                    <i class="ti ti-cash fs-16 me-2"></i>
                                    <span>Akun Saldo</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/special-transaction' ? 'active' : ''">
                                <RouterLink to="/outlet/special-transaction">
                                    <i class="ti ti-cash fs-16 me-2"></i>
                                    <span>Transaksi Khusus</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/data-kas' ? 'active' : ''">
                                <RouterLink to="/outlet/data-kas">
                                    <i class="ti ti-credit-card fs-16 me-2"></i>
                                    <span>Data Kas</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/data-loan' ? 'active' : ''">
                                <RouterLink to="/outlet/data-loan">
                                    <i class="ti ti-replace fs-16 me-2"></i>
                                    <span>Data Hutang</span>
                                </RouterLink>
                            </li>
                            <li :class="$route.path === '/outlet/data-piutang' ? 'active' : ''">
                                <RouterLink to="/outlet/data-piutang" >
                                    <i class="ti ti-arrow-merge-both fs-16 me-2"></i>
                                    <span>Data Piutang</span>
                                </RouterLink>
                            </li>
                        </ul>
                    </li> -->
                    <!-- <li class="submenu-open">
                        <h6 class="submenu-hdr">Laporan</h6>
                        <ul>
                            <li class="submenu">
                                <a href="javascript:void(0);">
                                    <i class="ti ti-chart-bar fs-16 me-2"></i>
                                    <span>
                                        Laporan Penjualan
                                    </span>
                                </a>
                            </li>
                            <li>
                                <a href="purchase-report.html">
                                    <i class="ti ti-chart-pie-2 fs-16 me-2"></i>
                                    <span>
                                        Laporan Pembelian
                                    </span>
                                </a>
                            </li>
                            <li>
                                <a href="purchase-report.html">
                                    <i class="ti ti-chart-area fs-16 me-2"></i>
                                    <span>
                                        Laporan Keuangan
                                    </span>
                                </a>
                            </li>
                        </ul>
                    </li> -->
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

declare const $: any;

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
</script>

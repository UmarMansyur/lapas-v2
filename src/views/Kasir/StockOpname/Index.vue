<script setup lang="ts">
import BreadCrumb from '../../../components/BreadCrumb.vue';
import DataTable from '../../../components/DataTable.vue';
import Modal from '../../../components/Modal.vue';
import useAPI from '../../../composables/api';
import usePagination from '../../../composables/pagination';
import { sessionStore } from '../../../stores/session';
import Parent from '../../Layout/Parent.vue';
import { computed, ref } from 'vue';

declare const bootstrap: any;

const session = sessionStore();
const outletId = session.active_outlet?.id;
const queryKey = ['cashier-stock-opname', String(outletId || '')];

const {
    data,
    setSearch,
    search,
    setPage,
    page,
    totalPage,
    nextPage,
    prevPage,
    startData,
    endData,
    totalData,
    setLimit,
    limit,
    isLoading,
    setSorting,
    sortBy,
} = usePagination(
    queryKey,
    `/cashier-stock-opname?outlet_id=${outletId || ''}`
);

const { getResource } = useAPI();
const detailReport = ref<any>(null);
const detailLoading = ref(false);
const detailSearch = ref('');
const detailPage = ref(1);
const detailPerPage = 10;

const formatDate = (value: string) =>
    new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

const formatNumber = (value: number) => new Intl.NumberFormat('id-ID').format(Number(value || 0));

const filteredDetails = computed(() => {
    if (!detailReport.value?.details) return [];
    const keyword = detailSearch.value.trim().toLowerCase();
    const items = keyword
        ? detailReport.value.details.filter((item: any) =>
            [item.product_name, item.barcode, item.category_name, item.unit_name]
                .filter(Boolean)
                .some((v: any) => String(v).toLowerCase().includes(keyword))
        )
        : detailReport.value.details;
    return items;
});

const detailTotalPage = computed(() =>
    Math.max(1, Math.ceil(filteredDetails.value.length / detailPerPage))
);

const paginatedDetails = computed(() => {
    const start = (detailPage.value - 1) * detailPerPage;
    return filteredDetails.value.slice(start, start + detailPerPage);
});

const detailStartData = computed(() =>
    filteredDetails.value.length ? (detailPage.value - 1) * detailPerPage + 1 : 0
);
const detailEndData = computed(() =>
    Math.min(detailPage.value * detailPerPage, filteredDetails.value.length)
);

const setDetailPage = (p: number) => {
    detailPage.value = Math.max(1, Math.min(p, detailTotalPage.value));
};

const openDetail = async (report: any) => {
    detailLoading.value = true;
    detailReport.value = null;
    detailSearch.value = '';
    detailPage.value = 1;
    const modalElement = document.getElementById('cashier-stock-opname-detail');

    if (modalElement) {
        new bootstrap.Modal(modalElement).show();
    }

    const response = await getResource(`/cashier-stock-opname/${report.id}`, true);
    detailReport.value = response?.data || null;
    detailLoading.value = false;
};
</script>

<template>
    <Parent>
        <BreadCrumb
            title="Stock Opname"
            subtitle="Riwayat lembar hitung fisik outlet"
        >
            <RouterLink to="/outlet/stock-opname/create" class="btn btn-primary">
                <i class="ti ti-clipboard-plus me-1"></i>
                Mulai Opname
            </RouterLink>
        </BreadCrumb>

        <section class="history-hero">
            <div class="history-hero__content">
                <div class="history-hero__copy">
                    <span class="history-hero__eyebrow">PENGENDALIAN INVENTORY / KASIR</span>
                    <h2>Catatan hitung fisik</h2>
                    <p>
                        Setiap lembar mencatat seluruh produk dan jumlah
                        fisik yang diserahkan untuk pemeriksaan.
                    </p>
                </div>
                <div class="history-hero__stats">
                    <div class="stat-box">
                        <span>Total Laporan</span>
                        <strong>{{ totalData }}</strong>
                    </div>
                    <div class="stat-box">
                        <span>Outlet Aktif</span>
                        <strong>{{ session.active_outlet?.name || '-' }}</strong>
                    </div>
                </div>
            </div>
        </section>

        <div class="instruction-strip">
            <i class="ti ti-info-circle"></i>
            <span>
                Gunakan tombol <strong>Mulai Opname</strong> untuk membuat satu lembar hitung
                lengkap. Stok saat ini akan diisi sebagai default stok fisik.
            </span>
        </div>

        <DataTable
            :data="data"
            :set-search="setSearch"
            :search="search"
            :set-page="setPage"
            :page="page"
            :total-page="totalPage"
            :next-page="nextPage"
            :prev-page="prevPage"
            :start-data="startData"
            :end-data="endData"
            :total-data="totalData"
            :set-limit="setLimit"
            :limit="limit"
            :columns="[
                { key: 'tanggal', label: 'Tanggal', sort: 'tanggal' },
                { key: 'penanggung_jawab', label: 'Penanggung Jawab' },
                { key: 'details_count', label: 'Produk' },
                { key: 'status', label: 'Status' },
                { key: 'action', label: 'Aksi', className: 'text-end' },
            ]"
            :is-loading="isLoading"
            :sort="sortBy"
            :set-sort="setSorting"
        >
            <tr v-for="report in data" :key="report.id">
                <td>
                    <div class="date-cell">
                        <div class="date-icon">
                            <i class="ti ti-calendar-event"></i>
                        </div>
                        <div>
                            <strong>{{ formatDate(report.tanggal) }}</strong>
                            <small>Laporan #{{ report.id }}</small>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="pj-cell">
                        <i class="ti ti-user-check"></i>
                        <span>{{ report.penanggung_jawab || '-' }}</span>
                    </div>
                </td>
                <td>
                    <span class="product-count">{{ report.details_count }} item</span>
                </td>
                <td>
                    <span class="status-badge">
                        <i class="ti ti-check"></i>
                        {{ report.status }}
                    </span>
                </td>
                <td class="text-end">
                    <button
                        type="button"
                        class="btn btn-sm btn-outline-secondary"
                        @click="openDetail(report)"
                    >
                        <i class="ti ti-eye me-1"></i>
                        Detail
                    </button>
                </td>
            </tr>
        </DataTable>

        <Modal
            modal_id="cashier-stock-opname-detail"
            title="Detail Lembar Stock Opname"
            modalClass="modal-xl"
        >
            <div class="modal-body">
                <div v-if="detailLoading" class="detail-state">
                    <div class="detail-spinner"></div>
                    <span>Memuat lembar hitung...</span>
                </div>

                <template v-else-if="detailReport">
                    <div class="detail-banner">
                        <div>
                            <span class="detail-banner__eyebrow">LEMBAR #{{ detailReport.id }}</span>
                            <strong>{{ formatDate(detailReport.tanggal) }}</strong>
                        </div>
                        <div class="detail-pj">
                            <span>Penanggung Jawab</span>
                            <strong>{{ detailReport.penanggung_jawab || '-' }}</strong>
                        </div>
                    </div>

                    <div class="detail-toolbar">
                        <div class="detail-search">
                            <div class="input-group input-group-sm">
                                <span class="input-group-text"><i class="ti ti-search"></i></span>
                                <input
                                    v-model="detailSearch"
                                    type="search"
                                    class="form-control"
                                    placeholder="Cari produk..."
                                    @input="detailPage = 1"
                                />
                            </div>
                        </div>
                        <div class="detail-info">
                            <span>{{ filteredDetails.length }} produk</span>
                        </div>
                    </div>

                    <div class="table-responsive detail-table-wrap">
                        <table class="table align-middle mb-0 detail-table">
                            <thead>
                                <tr>
                                    <th class="detail-no-col">No.</th>
                                    <th>Produk</th>
                                    <th>Kategori / Satuan</th>
                                    <th class="text-center">Stok Fisik</th>
                                    <th>Catatan</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-if="!paginatedDetails.length">
                                    <td colspan="5" class="text-center text-muted py-4">
                                        {{ detailSearch ? 'Produk tidak ditemukan' : 'Tidak ada data' }}
                                    </td>
                                </tr>
                                <tr v-for="(item, index) in paginatedDetails" :key="item.id">
                                    <td class="detail-number">
                                        {{ String((detailPage - 1) * detailPerPage + Number(index) + 1).padStart(2, '0') }}
                                    </td>
                                    <td>
                                        <div class="detail-product">
                                            <strong>{{ item.product_name }}</strong>
                                            <small>{{ item.barcode || 'Tanpa barcode' }}</small>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="detail-category">
                                            <span>{{ item.category_name || '-' }}</span>
                                            <small>{{ item.unit_name || 'Tanpa satuan' }}</small>
                                        </div>
                                    </td>
                                    <td class="text-center">
                                        <span class="physical-value">{{ formatNumber(item.stock_fisik) }}</span>
                                    </td>
                                    <td>
                                        <span class="detail-note">{{ item.catatan || '-' }}</span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div v-if="filteredDetails.length > detailPerPage" class="detail-pagination">
                        <div class="detail-pagination__info">
                            {{ detailStartData }} - {{ detailEndData }} dari {{ filteredDetails.length }}
                        </div>
                        <div class="detail-pagination__actions">
                            <button
                                type="button"
                                class="btn btn-sm btn-outline-secondary"
                                :disabled="detailPage <= 1"
                                @click="setDetailPage(detailPage - 1)"
                            >
                                <i class="ti ti-chevron-left"></i>
                            </button>
                            <span class="detail-pagination__page">{{ detailPage }} / {{ detailTotalPage }}</span>
                            <button
                                type="button"
                                class="btn btn-sm btn-outline-secondary"
                                :disabled="detailPage >= detailTotalPage"
                                @click="setDetailPage(detailPage + 1)"
                            >
                                <i class="ti ti-chevron-right"></i>
                            </button>
                        </div>
                    </div>
                </template>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                    Tutup
                </button>
            </div>
        </Modal>
    </Parent>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

.history-hero {
    position: relative;
    overflow: hidden;
    margin-bottom: 1rem;
    border-radius: 16px;
    background: linear-gradient(135deg, #0c1220 0%, #1a2744 50%, #1e3a5f 100%);
    box-shadow: 0 20px 40px rgba(12, 18, 32, 0.25);
}

.history-hero::before {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(ellipse at 80% 20%, rgba(59, 130, 246, 0.12), transparent 50%),
        radial-gradient(ellipse at 20% 80%, rgba(245, 158, 11, 0.08), transparent 50%);
    content: '';
    pointer-events: none;
}

.history-hero::after {
    position: absolute;
    inset: 0;
    opacity: 0.04;
    background-image: repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 20px),
        repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 20px);
    content: '';
    pointer-events: none;
}

.history-hero__content {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(260px, 0.38fr);
    gap: 2rem;
    align-items: center;
    padding: 2rem 2.25rem;
}

.history-hero__eyebrow {
    display: inline-block;
    margin-bottom: 0.5rem;
    padding: 0.3rem 0.7rem;
    border-radius: 6px;
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.14em;
}

.history-hero__copy h2 {
    margin: 0.5rem 0 0.6rem;
    color: #fff;
    font-family: 'Plus Jakarta Sans', Georgia, serif;
    font-size: clamp(1.5rem, 2.4vw, 2.25rem);
    font-weight: 800;
}

.history-hero__copy p {
    max-width: 600px;
    margin: 0;
    color: #94a3b8;
    font-size: 0.88rem;
    line-height: 1.6;
}

.history-hero__stats {
    display: grid;
    grid-template-columns: 0.65fr 1.35fr;
    gap: 1px;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    overflow: hidden;
}

.stat-box {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 80px;
    padding: 0.85rem 1rem;
    background: rgba(12, 18, 32, 0.7);
}

.stat-box span {
    color: #64748b;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
}

.stat-box strong {
    margin-top: 0.2rem;
    color: #e2e8f0;
    font-size: 1.1rem;
    font-weight: 700;
}

.instruction-strip {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    margin-bottom: 1rem;
    padding: 0.8rem 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    color: #475569;
    background: #f8fafc;
    font-size: 0.82rem;
}

.instruction-strip i {
    color: #3b82f6;
    font-size: 1.15rem;
}

.instruction-strip strong {
    color: #1e293b;
}

.date-cell {
    display: flex;
    align-items: center;
    gap: 0.65rem;
}

.date-icon {
    display: grid;
    width: 36px;
    height: 36px;
    place-items: center;
    border-radius: 8px;
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    color: #2563eb;
}

.date-cell div {
    display: flex;
    flex-direction: column;
}

.date-cell strong {
    color: #1e293b;
    font-size: 0.88rem;
    font-weight: 600;
}

.date-cell small {
    margin-top: 0.15rem;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
}

.pj-cell {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: #1e293b;
    font-weight: 600;
}

.pj-cell i {
    color: #3b82f6;
    font-size: 1.1rem;
}

.product-count {
    display: inline-flex;
    padding: 0.3rem 0.6rem;
    border-radius: 6px;
    background: #f1f5f9;
    color: #475569;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.82rem;
    font-weight: 600;
}

.status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.65rem;
    border-radius: 8px;
    color: #065f46;
    background: #ecfdf5;
    font-size: 0.75rem;
    font-weight: 700;
}

.status-badge i {
    font-size: 0.9rem;
}

.detail-state {
    display: flex;
    min-height: 300px;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    color: #64748b;
}

.detail-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid #e2e8f0;
    border-top-color: #3b82f6;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.detail-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
    padding: 1.15rem 1.25rem;
    border-radius: 14px;
    background: linear-gradient(135deg, #0c1220 0%, #1a2744 100%);
    color: #fff;
}

.detail-banner > div:first-child {
    display: flex;
    flex-direction: column;
}

.detail-banner__eyebrow {
    color: #94a3b8;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
}

.detail-banner > div:first-child strong {
    margin-top: 0.2rem;
    font-size: 1.1rem;
    font-weight: 700;
}

.detail-pj {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}

.detail-pj span {
    color: #64748b;
    font-size: 0.68rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
}

.detail-pj strong {
    margin-top: 0.15rem;
    color: #e2e8f0;
    font-size: 0.95rem;
    font-weight: 700;
}

.detail-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 0.75rem;
}

.detail-search {
    width: min(100%, 260px);
}

.detail-search .input-group-text {
    background: #f8fafc;
    border-color: #e2e8f0;
}

.detail-info {
    color: #64748b;
    font-size: 0.82rem;
}

.detail-table-wrap {
    max-height: 420px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow: hidden;
}

.detail-table thead {
    position: sticky;
    top: 0;
    z-index: 2;
}

.detail-table th {
    padding: 0.75rem 0.85rem;
    color: #64748b;
    background: #f8fafc;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
}

.detail-table td {
    padding: 0.75rem 0.85rem;
}

.detail-no-col {
    width: 56px;
}

.detail-number {
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
}

.detail-product {
    display: flex;
    flex-direction: column;
}

.detail-product strong {
    color: #1e293b;
    font-size: 0.88rem;
    font-weight: 600;
}

.detail-product small {
    margin-top: 0.12rem;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
}

.detail-category {
    display: flex;
    flex-direction: column;
}

.detail-category span {
    color: #475569;
    font-size: 0.82rem;
}

.detail-category small {
    margin-top: 0.1rem;
    color: #94a3b8;
    font-size: 0.7rem;
}

.physical-value {
    display: inline-flex;
    min-width: 52px;
    min-height: 36px;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    color: #1e40af;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.88rem;
    font-weight: 700;
}

.detail-note {
    color: #64748b;
    font-size: 0.82rem;
}

.detail-pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid #e2e8f0;
}

.detail-pagination__info {
    color: #64748b;
    font-size: 0.82rem;
}

.detail-pagination__actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.detail-pagination__page {
    color: #475569;
    font-size: 0.82rem;
    font-weight: 600;
    min-width: 50px;
    text-align: center;
}

@media (max-width: 991.98px) {
    .history-hero__content {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 767.98px) {
    .history-hero__content {
        padding: 1.4rem;
    }

    .detail-banner {
        flex-direction: column;
        align-items: stretch;
    }

    .detail-pj {
        align-items: flex-start;
    }

    .detail-toolbar {
        flex-direction: column;
        align-items: stretch;
    }

    .detail-search {
        width: 100%;
    }
}
</style>

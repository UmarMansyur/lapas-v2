<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import Modal from '../../../components/Modal.vue';
import Pagination from '../../../components/Pagination.vue';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import Parent from '../../Layout/Parent.vue';

const { getResource, postResource } = useAPI();

const today = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

const currency = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const number = (value: number | string) =>
    new Intl.NumberFormat('id-ID').format(Number(value || 0));

const outlets = ref<any[]>([]);
const reports = ref<any[]>([]);
const selectedOutletId = ref<number | null>(null);
const reportDate = ref(today());
const items = ref<any[]>([]);
const inventorySearch = ref('');
const loadingPreview = ref(false);
const saving = ref(false);
const listLoading = ref(false);
const search = ref('');
const page = ref(1);
const totalPage = ref(1);
const totalData = ref(0);
const detailReport = ref<any>(null);

const selectedOutlet = computed(() =>
    outlets.value.find((outlet) => outlet.id === selectedOutletId.value)
);

const visibleItems = computed(() => {
    const keyword = inventorySearch.value.trim().toLowerCase();

    if (!keyword) {
        return items.value;
    }

    return items.value.filter((item) =>
        [item.product_name, item.barcode, item.category_name]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(keyword))
    );
});

const totalSystem = computed(() =>
    items.value.reduce(
        (total, item) => total + Number(item.stock_sistem || 0) * Number(item.price || 0),
        0
    )
);

const totalPhysical = computed(() =>
    items.value.reduce(
        (total, item) => total + Number(item.stock_stock_opname || 0) * Number(item.price || 0),
        0
    )
);

const assetDifference = computed(() => totalPhysical.value - totalSystem.value);
const differenceCount = computed(() =>
    items.value.filter((item) => Number(item.stock_stock_opname) !== Number(item.stock_sistem)).length
);

const loadOutlets = async () => {
    const response = await getResource('/outlet?limit=100&sort_by=name&sort_order=asc', true);
    outlets.value = response?.data?.data || [];
};

const loadReports = async () => {
    listLoading.value = true;
    const params = new URLSearchParams({
        page: String(page.value),
        limit: '10',
        sort_by: 'tanggal',
        sort_order: 'desc',
    });

    if (search.value.trim()) {
        params.set('search', search.value.trim());
    }

    const response = await getResource(`/stock-opname-outlet?${params.toString()}`, true);
    reports.value = response?.data?.data || [];
    totalPage.value = Number(response?.data?.total_page || 1);
    totalData.value = Number(response?.data?.total_data || 0);
    listLoading.value = false;
};

const loadPreview = async () => {
    items.value = [];
    inventorySearch.value = '';

    if (!selectedOutletId.value) {
        return;
    }

    loadingPreview.value = true;
    const response = await getResource(
        `/stock-opname-outlet/preview?outlet_id=${selectedOutletId.value}`,
        true
    );
    items.value = response?.data?.items || [];
    loadingPreview.value = false;
};

watch(selectedOutletId, loadPreview);

const normalizePhysicalStock = (item: any) => {
    const value = Math.max(0, Math.trunc(Number(item.stock_stock_opname || 0)));
    item.stock_stock_opname = value;
};

const saveStockOpname = async () => {
    if (!selectedOutletId.value || !items.value.length) {
        toast.error('Pilih outlet dengan inventory terlebih dahulu.');
        return;
    }

    saving.value = true;
    const response = await postResource('/stock-opname-outlet', {
        outlet_id: selectedOutletId.value,
        tanggal: reportDate.value,
        details: items.value.map((item) => ({
            outlet_inventory_id: item.outlet_inventory_id,
            stock_stock_opname: Number(item.stock_stock_opname),
            catatan: item.catatan || null,
        })),
    }, true);
    saving.value = false;

    if (response?.status) {
        toast.success(response.message);
        selectedOutletId.value = null;
        reportDate.value = today();
        items.value = [];
        page.value = 1;
        await loadReports();
    }
};

const openDetail = async (report: any) => {
    const response = await getResource(`/stock-opname-outlet/${report.id}`, true);
    detailReport.value = response?.data || null;

    if (detailReport.value) {
        const modalElement = document.getElementById('stock-opname-outlet-detail');
        if (modalElement) {
            // @ts-ignore
            new bootstrap.Modal(modalElement).show();
        }
    }
};

const statusClass = (status: string) => {
    if (status === 'Sesuai') return 'bg-success-subtle text-success';
    if (status === 'Disesuaikan') return 'bg-primary-subtle text-primary';
    if (status === 'Tidak Valid') return 'bg-danger-subtle text-danger';
    return 'bg-warning-subtle text-warning-emphasis';
};

const setPage = async (value: number) => {
    page.value = value;
    await loadReports();
};

const nextPage = () => setPage(Math.min(totalPage.value, page.value + 1));
const prevPage = () => setPage(Math.max(1, page.value - 1));
const submitSearch = async () => {
    page.value = 1;
    await loadReports();
};

onMounted(async () => {
    await Promise.all([loadOutlets(), loadReports()]);
});
</script>

<template>
    <Parent>
        <BreadCrumb
            title="Stock Opname Outlet"
            subtitle="Catat stok fisik outlet tanpa langsung mengubah stok sistem"
        >
            <div class="audit-chip">
                <i class="ti ti-shield-check"></i>
                Audit dua tahap
            </div>
        </BreadCrumb>

        <section class="audit-hero">
            <div>
                <span class="audit-hero__eyebrow">INVENTORY CONTROL / OUTLET</span>
                <h2>Hitung fisik. Simpan bukti. Sesuaikan setelah verifikasi.</h2>
                <p>
                    Stock opname hanya merekam perbedaan. Perubahan stok dilakukan dari halaman
                    Penyesuaian Stock dengan sidik jari penanggung jawab.
                </p>
            </div>
            <div class="audit-hero__seal" aria-hidden="true">
                <i class="ti ti-clipboard-data"></i>
                <span>SO</span>
            </div>
        </section>

        <div class="row g-4">
            <div class="col-xl-4">
                <section class="card audit-card h-100">
                    <div class="card-body">
                        <div class="section-number">01</div>
                        <h5 class="mb-1">Pilih area pemeriksaan</h5>
                        <p class="text-muted small mb-4">
                            Posisi stok sistem dikunci saat laporan disimpan.
                        </p>

                        <label class="form-label">Tanggal laporan</label>
                        <input
                            v-model="reportDate"
                            type="date"
                            class="form-control mb-3"
                            :max="today()"
                        />

                        <label class="form-label">Outlet</label>
                        <select v-model="selectedOutletId" class="form-select">
                            <option :value="null">Pilih outlet</option>
                            <option v-for="outlet in outlets" :key="outlet.id" :value="outlet.id">
                                {{ outlet.name }}{{ outlet.block_name ? ` / ${outlet.block_name}` : '' }}
                            </option>
                        </select>

                        <div v-if="selectedOutlet" class="outlet-ticket">
                            <span>Lokasi terpilih</span>
                            <strong>{{ selectedOutlet.name }}</strong>
                            <small>{{ selectedOutlet.address || 'Alamat belum dicatat' }}</small>
                        </div>

                        <div class="mt-4">
                            <div class="d-flex justify-content-between small mb-2">
                                <span class="text-muted">Kelengkapan produk</span>
                                <strong>{{ number(items.length) }} item</strong>
                            </div>
                            <div class="progress audit-progress">
                                <div
                                    class="progress-bar"
                                    :style="{ width: items.length ? '100%' : '0%' }"
                                ></div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <div class="col-xl-8">
                <section class="card audit-card">
                    <div class="card-body">
                        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                            <div>
                                <div class="section-number">02</div>
                                <h5 class="mb-1">Masukkan hasil hitung fisik</h5>
                                <p class="text-muted small mb-0">
                                    Seluruh produk wajib dilaporkan dalam satu laporan.
                                </p>
                            </div>
                            <div class="input-group inventory-search">
                                <span class="input-group-text"><i class="ti ti-search"></i></span>
                                <input
                                    v-model="inventorySearch"
                                    type="search"
                                    class="form-control"
                                    placeholder="Cari produk..."
                                />
                            </div>
                        </div>

                        <div v-if="loadingPreview" class="audit-loading">
                            <span class="spinner-border spinner-border-sm"></span>
                            Memuat inventory outlet...
                        </div>

                        <div v-else-if="!selectedOutletId" class="audit-empty">
                            <i class="ti ti-map-pin"></i>
                            <strong>Outlet belum dipilih</strong>
                            <span>Pilih outlet untuk mulai menghitung stok fisik.</span>
                        </div>

                        <div v-else-if="!items.length" class="audit-empty audit-empty--warning">
                            <i class="ti ti-package-off"></i>
                            <strong>Inventory kosong</strong>
                            <span>Outlet ini belum mempunyai produk untuk diperiksa.</span>
                        </div>

                        <div v-else class="inventory-grid-wrap">
                            <table class="table align-middle audit-table mb-0">
                                <thead>
                                    <tr>
                                        <th>Produk</th>
                                        <th class="text-center">Sistem</th>
                                        <th style="width: 135px;">Fisik</th>
                                        <th class="text-center">Selisih</th>
                                        <th>Catatan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="item in visibleItems" :key="item.outlet_inventory_id">
                                        <td>
                                            <strong>{{ item.product_name }}</strong>
                                            <small>{{ item.unit_name || 'Tanpa satuan' }} · {{ currency(item.price) }}</small>
                                        </td>
                                        <td class="text-center fw-semibold">{{ number(item.stock_sistem) }}</td>
                                        <td>
                                            <input
                                                v-model.number="item.stock_stock_opname"
                                                type="number"
                                                min="0"
                                                step="1"
                                                class="form-control form-control-sm physical-input"
                                                @change="normalizePhysicalStock(item)"
                                            />
                                        </td>
                                        <td class="text-center">
                                            <span
                                                class="difference-pill"
                                                :class="{
                                                    'is-zero': Number(item.stock_stock_opname) === Number(item.stock_sistem),
                                                    'is-minus': Number(item.stock_stock_opname) < Number(item.stock_sistem),
                                                    'is-plus': Number(item.stock_stock_opname) > Number(item.stock_sistem),
                                                }"
                                            >
                                                {{ Number(item.stock_stock_opname) - Number(item.stock_sistem) > 0 ? '+' : '' }}
                                                {{ number(Number(item.stock_stock_opname) - Number(item.stock_sistem)) }}
                                            </span>
                                        </td>
                                        <td>
                                            <input
                                                v-model="item.catatan"
                                                type="text"
                                                maxlength="1000"
                                                class="form-control form-control-sm"
                                                placeholder="Opsional"
                                            />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div v-if="items.length" class="audit-summary">
                            <div>
                                <span>Aset sistem</span>
                                <strong>{{ currency(totalSystem) }}</strong>
                            </div>
                            <div>
                                <span>Aset fisik</span>
                                <strong>{{ currency(totalPhysical) }}</strong>
                            </div>
                            <div :class="assetDifference < 0 ? 'is-negative' : 'is-positive'">
                                <span>Selisih aset</span>
                                <strong>{{ currency(assetDifference) }}</strong>
                                <small>{{ differenceCount }} produk berbeda</small>
                            </div>
                            <button
                                type="button"
                                class="btn btn-primary px-4"
                                :disabled="saving || !items.length"
                                @click="saveStockOpname"
                            >
                                <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                                <i v-else class="ti ti-device-floppy me-2"></i>
                                Simpan Stock Opname
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </div>

        <section class="card audit-card mt-4">
            <div class="card-body p-0">
                <div class="history-toolbar">
                    <div>
                        <span class="section-number">03</span>
                        <h5 class="mb-0">Riwayat pemeriksaan</h5>
                    </div>
                    <div class="input-group history-search">
                        <input
                            v-model="search"
                            type="search"
                            class="form-control"
                            placeholder="Cari outlet..."
                            @keyup.enter="submitSearch"
                        />
                        <button type="button" class="btn btn-dark" @click="submitSearch">
                            <i class="ti ti-search"></i>
                        </button>
                    </div>
                </div>

                <div class="table-responsive">
                    <table class="table align-middle mb-0 history-table">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Outlet</th>
                                <th>Operator</th>
                                <th>Tim Opname</th>
                                <th class="text-end">Aset Sistem</th>
                                <th class="text-end">Aset Fisik</th>
                                <th class="text-end">Selisih</th>
                                <th>Status</th>
                                <th class="text-end">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="listLoading">
                                <td colspan="9" class="text-center py-5">
                                    <span class="spinner-border spinner-border-sm me-2"></span>Memuat data...
                                </td>
                            </tr>
                            <tr v-else-if="!reports.length">
                                <td colspan="9" class="text-center text-muted py-5">
                                    Belum ada stock opname outlet.
                                </td>
                            </tr>
                            <tr v-for="report in reports" v-else :key="report.id">
                                <td>{{ new Date(`${report.tanggal}T00:00:00`).toLocaleDateString('id-ID') }}</td>
                                <td class="fw-semibold">{{ report.outlet?.name || '-' }}</td>
                                <td>{{ report.user?.username || '-' }}</td>
                                <td>
                                    <div class="report-team">
                                        <strong>{{ report.karyawan?.nama || '-' }} + {{ report.tamping?.nama || '-' }}</strong>
                                        <small>Administrator: {{ report.administrator?.nama || '-' }}</small>
                                    </div>
                                </td>
                                <td class="text-end">{{ currency(report.total_aset_sistem) }}</td>
                                <td class="text-end">{{ currency(report.total_aset_stock_opname) }}</td>
                                <td
                                    class="text-end fw-semibold"
                                    :class="Number(report.selisih) < 0 ? 'text-danger' : 'text-success'"
                                >
                                    {{ currency(report.selisih) }}
                                </td>
                                <td>
                                    <span class="badge" :class="statusClass(report.status)">
                                        {{ report.status }}
                                    </span>
                                </td>
                                <td class="text-end">
                                    <button
                                        type="button"
                                        class="btn btn-sm btn-outline-secondary"
                                        @click="openDetail(report)"
                                    >
                                        <i class="ti ti-eye me-1"></i>Detail
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <Pagination
                    :page="page"
                    :total-page="totalPage"
                    :start-data="totalData ? (page - 1) * 10 + 1 : 0"
                    :end-data="Math.min(page * 10, totalData)"
                    :total-data="totalData"
                    :set-page="setPage"
                    :next-page="nextPage"
                    :prev-page="prevPage"
                />
            </div>
        </section>

        <Modal
            modal_id="stock-opname-outlet-detail"
            title="Detail Stock Opname Outlet"
            modalClass="modal-xl"
        >
            <div v-if="detailReport" class="modal-body">
                <div class="detail-banner">
                    <div>
                        <span>{{ detailReport.outlet?.name }}</span>
                        <strong>{{ new Date(`${detailReport.tanggal}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'long' }) }}</strong>
                        <small class="detail-team-line">
                            Karyawan: {{ detailReport.karyawan?.nama || '-' }}
                            · Tamping: {{ detailReport.tamping?.nama || '-' }}
                            · Administrator: {{ detailReport.administrator?.nama || '-' }}
                        </small>
                    </div>
                    <span class="badge" :class="statusClass(detailReport.status)">
                        {{ detailReport.status }}
                    </span>
                </div>
                <div class="table-responsive detail-table-wrap">
                    <table class="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th class="text-end">Harga</th>
                                <th class="text-center">Sistem</th>
                                <th class="text-center">Fisik</th>
                                <th class="text-center">Selisih</th>
                                <th>Catatan</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="detail in detailReport.details" :key="detail.id">
                                <td class="fw-semibold">{{ detail.outlet_inventory?.product?.name || '-' }}</td>
                                <td class="text-end">{{ currency(detail.price) }}</td>
                                <td class="text-center">{{ number(detail.stock_sistem) }}</td>
                                <td class="text-center">{{ number(detail.stock_stock_opname) }}</td>
                                <td class="text-center fw-semibold">{{ number(detail.selisih) }}</td>
                                <td>{{ detail.catatan || '-' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            </div>
        </Modal>
    </Parent>
</template>

<style scoped>
.audit-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.55rem 0.8rem;
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    color: #334155;
    background: #fff;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.03em;
}

.audit-hero {
    position: relative;
    display: flex;
    min-height: 220px;
    align-items: center;
    justify-content: space-between;
    overflow: hidden;
    margin-bottom: 1.5rem;
    padding: 2.2rem 2.5rem;
    border-radius: 20px;
    color: #fff;
    background:
        radial-gradient(circle at 78% 20%, rgba(245, 158, 11, 0.24), transparent 24%),
        linear-gradient(125deg, #111827 0%, #1e293b 58%, #263548 100%);
    box-shadow: 0 20px 45px rgba(15, 23, 42, 0.2);
}

.audit-hero::after {
    position: absolute;
    inset: 0;
    opacity: 0.08;
    background-image: repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 18px);
    content: '';
}

.audit-hero > * {
    position: relative;
    z-index: 1;
}

.audit-hero__eyebrow {
    color: #fbbf24;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.18em;
}

.audit-hero h2 {
    max-width: 680px;
    margin: 0.55rem 0 0.75rem;
    color: #fff;
    font-size: clamp(1.5rem, 2.4vw, 2.25rem);
}

.audit-hero p {
    max-width: 690px;
    margin: 0;
    color: #cbd5e1;
    line-height: 1.65;
}

.audit-hero__seal {
    display: grid;
    width: 120px;
    height: 120px;
    place-items: center;
    flex: 0 0 120px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.06);
    box-shadow: inset 0 0 0 10px rgba(255, 255, 255, 0.025);
}

.audit-hero__seal i {
    font-size: 2.1rem;
}

.audit-hero__seal span {
    margin-top: -1.8rem;
    color: #fbbf24;
    font-size: 0.75rem;
    font-weight: 900;
    letter-spacing: 0.24em;
}

.audit-card {
    overflow: hidden;
    border: 1px solid #e5eaf0;
    border-radius: 18px;
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.055);
}

.section-number {
    display: inline-flex;
    margin-bottom: 0.65rem;
    padding: 0.22rem 0.55rem;
    border-radius: 6px;
    color: #92400e;
    background: #fef3c7;
    font-size: 0.68rem;
    font-weight: 900;
    letter-spacing: 0.12em;
}

.outlet-ticket {
    display: flex;
    flex-direction: column;
    margin-top: 1.25rem;
    padding: 1rem;
    border-left: 4px solid #f59e0b;
    border-radius: 0 12px 12px 0;
    background: #f8fafc;
}

.outlet-ticket span,
.outlet-ticket small {
    color: #64748b;
}

.outlet-ticket strong {
    margin: 0.15rem 0;
    color: #172033;
}

.audit-progress {
    height: 7px;
    background: #e8edf3;
}

.audit-progress .progress-bar {
    background: #f59e0b;
}

.inventory-search {
    width: min(100%, 280px);
}

.audit-loading,
.audit-empty {
    display: flex;
    min-height: 300px;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    color: #64748b;
}

.audit-empty {
    flex-direction: column;
    border: 1px dashed #cbd5e1;
    border-radius: 14px;
    background: #f8fafc;
}

.audit-empty i {
    color: #94a3b8;
    font-size: 2.4rem;
}

.audit-empty--warning i {
    color: #f59e0b;
}

.inventory-grid-wrap {
    max-height: 520px;
    overflow: auto;
    border: 1px solid #e8edf3;
    border-radius: 14px;
}

.audit-table thead {
    position: sticky;
    top: 0;
    z-index: 2;
    background: #f8fafc;
}

.audit-table th,
.audit-table td,
.history-table th,
.history-table td {
    padding: 0.82rem 0.9rem;
    vertical-align: middle;
}

.audit-table td:first-child {
    min-width: 210px;
}

.audit-table td:first-child small {
    display: block;
    margin-top: 0.2rem;
    color: #64748b;
}

.physical-input {
    border-color: #94a3b8;
    font-weight: 700;
    text-align: center;
}

.difference-pill {
    display: inline-flex;
    min-width: 48px;
    justify-content: center;
    padding: 0.3rem 0.5rem;
    border-radius: 999px;
    color: #fff;
    background: #0f766e;
    font-weight: 800;
}

.difference-pill.is-zero {
    color: #475569;
    background: #e2e8f0;
}

.difference-pill.is-minus {
    background: #dc2626;
}

.difference-pill.is-plus {
    background: #15803d;
}

.audit-summary {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
    gap: 0.75rem;
    align-items: stretch;
    margin-top: 1rem;
}

.audit-summary > div {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0.75rem 0.85rem;
    border: 1px solid #e8edf3;
    border-radius: 12px;
    background: #f8fafc;
}

.audit-summary span,
.audit-summary small {
    color: #64748b;
    font-size: 0.72rem;
}

.audit-summary strong {
    margin: 0.15rem 0;
    color: #172033;
}

.audit-summary .is-negative strong {
    color: #dc2626;
}

.audit-summary .is-positive strong {
    color: #15803d;
}

.history-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem;
    border-bottom: 1px solid #e8edf3;
}

.history-search {
    width: min(100%, 320px);
}

.history-table thead {
    background: #f8fafc;
}

.report-team {
    display: flex;
    min-width: 170px;
    flex-direction: column;
}

.report-team small,
.detail-team-line {
    margin-top: 0.15rem;
    color: #64748b;
    font-size: 0.72rem;
}

.detail-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding: 1rem 1.1rem;
    border-radius: 13px;
    background: #f8fafc;
}

.detail-banner div {
    display: flex;
    flex-direction: column;
}

.detail-banner span {
    color: #64748b;
}

.detail-table-wrap {
    max-height: 520px;
    border: 1px solid #e8edf3;
    border-radius: 12px;
}

@media (max-width: 991.98px) {
    .audit-hero__seal {
        display: none;
    }

    .audit-summary {
        grid-template-columns: 1fr 1fr;
    }
}

@media (max-width: 575.98px) {
    .audit-hero {
        padding: 1.5rem;
    }

    .audit-summary,
    .history-toolbar {
        grid-template-columns: 1fr;
    }

    .history-toolbar {
        align-items: stretch;
        flex-direction: column;
    }

    .history-search {
        width: 100%;
    }
}
</style>

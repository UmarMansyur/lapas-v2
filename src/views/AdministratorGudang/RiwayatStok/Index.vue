<script setup lang="ts">
import { onMounted, ref } from 'vue';
import Parent from '../../Layout/Parent.vue';
import Modal from '../../../components/Modal.vue';
import Pagination from '../../../components/Pagination.vue';
import useAPI from '../../../composables/api';

const { getResource } = useAPI();

const currency = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const number = (value: number | string) =>
    new Intl.NumberFormat('id-ID').format(Number(value || 0));

const reports = ref<any[]>([]);
const loading = ref(false);
const search = ref('');
const page = ref(1);
const totalPage = ref(1);
const totalData = ref(0);
const selectedOutlet = ref('');
const selectedDate = ref('');
const outlets = ref<any[]>([]);
const detailReport = ref<any>(null);
const loadingDetail = ref(false);

const loadReports = async () => {
    loading.value = true;
    const params = new URLSearchParams({
        page: String(page.value),
        limit: '10',
        sort_by: 'report_date',
        sort_order: 'desc',
    });

    if (search.value.trim()) {
        params.set('search', search.value.trim());
    }

    if (selectedOutlet.value) {
        params.set('outlet_id', selectedOutlet.value);
    }

    if (selectedDate.value) {
        params.set('report_date', selectedDate.value);
    }

    const response = await getResource(`/save-stock-harian?${params.toString()}`, true);
    reports.value = response?.data?.data || [];
    totalPage.value = Number(response?.data?.total_page || 1);
    totalData.value = Number(response?.data?.total_data || 0);
    loading.value = false;
};

const loadOutlets = async () => {
    const response = await getResource('/outlet?type=all', true);
    outlets.value = response?.data?.data || [];
};

const openDetail = async (report: any) => {
    loadingDetail.value = true;
    detailReport.value = null;

    const response = await getResource(`/save-stock-harian/${report.id}`, true);
    detailReport.value = response?.data || null;
    loadingDetail.value = false;

    if (detailReport.value) {
        const modalElement = document.getElementById('snapshot-detail-modal');
        if (modalElement) {
            // @ts-ignore
            new bootstrap.Modal(modalElement).show();
        }
    }
};

const setPage = async (value: number) => {
    page.value = value;
    await loadReports();
};

const nextPage = () => setPage(Math.min(totalPage.value, page.value + 1));
const prevPage = () => setPage(Math.max(1, page.value - 1));

const submitFilter = async () => {
    page.value = 1;
    await loadReports();
};

const resetFilter = async () => {
    selectedOutlet.value = '';
    selectedDate.value = '';
    search.value = '';
    page.value = 1;
    await loadReports();
};

onMounted(async () => {
    await loadOutlets();
    await loadReports();
});
</script>

<template>
    <Parent>
        <!-- Hero Section -->
        <div class="card border-0 shadow-sm mb-4 bg-secondary">
            <div class="card-body p-4">
                <div class="row align-items-center">
                    <div class="col-lg-8">
                        <span class="badge bg-primary bg-opacity-25 text-white fw-bold text-uppercase mb-2" style="font-size: .7rem; letter-spacing: .05em;">
                            <i class="ti ti-camera me-1"></i> Stock Snapshot
                        </span>
                        <h2 class="text-white fw-bold mb-2">Riwayat Stok Harian</h2>
                        <p class="text-white-50 mb-0" style="font-size: .9rem; line-height: 1.6;">
                            Catatan snapshot stok outlet per hari yang tersimpan otomatis saat setoran harian atau setoran finger berhasil diproses.
                        </p>
                    </div>
                    <div class="col-lg-4 text-end">
                        <div class="d-inline-flex align-items-center gap-3 p-3 rounded-3 bg-primary bg-opacity-10">
                            <div class="text-center">
                                <div class="text-white-50 fw-semibold text-uppercase" style="font-size: .65rem; letter-spacing: .05em;">Total Data</div>
                                <div class="text-white fw-bold" style="font-size: 1.8rem;">{{ number(totalData) }}</div>
                                <div class="text-white-50" style="font-size: .72rem;">Snapshot</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Filter Section -->
        <div class="card border-0 shadow-sm mb-4" style="border-radius: 16px;">
            <div class="card-body p-4">
                <div class="row g-3">
                    <div class="col-md-4">
                        <label class="form-label fw-semibold">Outlet/Cabang</label>
                        <select class="form-select" v-model="selectedOutlet" @change="submitFilter">
                            <option value="">Semua Outlet</option>
                            <option v-for="outlet in outlets" :key="outlet.id" :value="outlet.id">
                                {{ outlet.name }}
                            </option>
                        </select>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label fw-semibold">Tanggal</label>
                        <input type="date" class="form-control" v-model="selectedDate" @change="submitFilter" />
                    </div>
                    <div class="col-md-3">
                        <label class="form-label fw-semibold">Cari Outlet</label>
                        <input type="search" class="form-control" placeholder="Nama outlet..." v-model="search" @keyup.enter="submitFilter" />
                    </div>
                    <div class="col-md-2 d-flex align-items-end gap-2">
                        <button type="button" class="btn btn-dark flex-grow-1" @click="submitFilter">
                            <i class="ti ti-search me-1"></i> Filter
                        </button>
                        <button type="button" class="btn btn-outline-secondary" @click="resetFilter" title="Reset Filter">
                            <i class="ti ti-refresh"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Table Section -->
        <div class="card border-0 shadow-sm" style="border-radius: 16px;">
            <div class="card-header bg-white border-bottom px-4 py-3">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center gap-3">
                        <span class="badge bg-teal fw-bold rounded-2" style="width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: .75rem; background-color: #0d9488;">01</span>
                        <div>
                            <h5 class="fw-bold mb-0">Daftar Snapshot Stok</h5>
                            <p class="text-muted mb-0" style="font-size: .8rem;">Data snapshot stok harian per outlet</p>
                        </div>
                    </div>
                    <button type="button" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" @click="loadReports" :disabled="loading">
                        <i class="ti ti-refresh" :class="{ 'spin': loading }"></i>
                        <span>Muat Ulang</span>
                    </button>
                </div>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="bg-light">
                            <tr>
                                <th class="ps-4 text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Tanggal</th>
                                <th class="text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Outlet/Cabang</th>
                                <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Jumlah Produk</th>
                                <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Total Aset</th>
                                <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Status</th>
                                <th class="text-end pe-4 text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="loading">
                                <td colspan="6" class="text-center py-5">
                                    <div class="spinner-border spinner-border-sm text-success me-2" role="status"></div>
                                    Memuat data...
                                </td>
                            </tr>
                            <tr v-else-if="!reports.length">
                                <td colspan="6" class="text-center text-muted py-5">
                                    <i class="ti ti-database-off d-block mb-2" style="font-size: 2rem;"></i>
                                    Belum ada data snapshot stok.
                                </td>
                            </tr>
                            <template v-else>
                                <tr v-for="item in reports" :key="item.id">
                                    <td class="ps-4">
                                        <div class="fw-semibold">
                                            {{ new Date(item.report_date).toLocaleDateString('id-ID', { weekday: 'long', dateStyle: 'medium' }) }}
                                        </div>
                                    </td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="d-flex align-items-center justify-content-center rounded-3 bg-success bg-opacity-15 text-success" style="width: 36px; height: 36px; font-size: 1rem;">
                                                <i class="ti ti-building-store"></i>
                                            </div>
                                            <span class="fw-semibold">{{ item.outlet?.name || '-' }}</span>
                                        </div>
                                    </td>
                                    <td class="text-center">
                                        <span class="badge bg-light text-dark fw-bold rounded-2" style="font-size: .8rem;">
                                            {{ number(item.details_count || 0) }} produk
                                        </span>
                                    </td>
                                    <td class="text-end fw-bold" style="color: #0d9488;">
                                        {{ currency(item.total_aset) }}
                                    </td>
                                    <td class="text-center">
                                        <span class="badge bg-success bg-opacity-15 text-success fw-bold rounded-2">
                                            <i class="ti ti-check me-1"></i> Tersimpan
                                        </span>
                                    </td>
                                    <td class="text-end pe-4">
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-1"
                                            @click="openDetail(item)"
                                        >
                                            <i class="ti ti-eye"></i>
                                            <span>Detail</span>
                                        </button>
                                    </td>
                                </tr>
                            </template>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="card-footer bg-white border-top px-4 py-3">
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
        </div>

        <!-- Detail Modal -->
        <Modal
            modal_id="snapshot-detail-modal"
            title=""
            modalClass="modal-xl"
        >
            <div v-if="detailReport" class="modal-body p-0">
                <!-- Modal Header -->
                <div class="p-4" style="background: linear-gradient(135deg, #0f766e 0%, #115e59 100%); border-radius: 12px 12px 0 0;">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
                        <div>
                            <span class="badge bg-white bg-opacity-25 text-white fw-bold rounded-2 mb-1" style="font-size: .68rem; letter-spacing: .05em;">
                                SNAPSHOT #{{ detailReport.id }}
                            </span>
                            <h4 class="text-white fw-bold mb-1">{{ detailReport.outlet?.name || '-' }}</h4>
                            <span class="text-white-50" style="font-size: .8rem;">
                                {{ new Date(detailReport.report_date).toLocaleDateString('id-ID', { weekday: 'long', dateStyle: 'long' }) }}
                            </span>
                        </div>
                        <div class="text-end p-3 rounded-3 bg-white bg-opacity-10">
                            <div class="text-white-50 fw-semibold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Total Aset</div>
                            <div class="text-white fw-bold" style="font-size: 1.3rem;">{{ currency(detailReport.total_aset) }}</div>
                        </div>
                    </div>
                </div>

                <div class="p-4">
                    <!-- Summary Cards -->
                    <div class="row g-3 mb-4">
                        <div class="col-md-4">
                            <div class="card border-0 bg-light h-100" style="border-radius: 12px;">
                                <div class="card-body p-3 text-center">
                                    <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-15 text-success mb-2" style="width: 48px; height: 48px; font-size: 1.3rem;">
                                        <i class="ti ti-package"></i>
                                    </div>
                                    <div class="text-muted fw-semibold text-uppercase" style="font-size: .68rem; letter-spacing: .05em;">Produk Tercatat</div>
                                    <div class="fw-bold" style="font-size: 1.4rem;">{{ number(detailReport.details?.length || 0) }}</div>
                                    <div class="text-muted" style="font-size: .72rem;">baris inventory</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="card border-0 bg-light h-100" style="border-radius: 12px;">
                                <div class="card-body p-3 text-center">
                                    <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-15 text-primary mb-2" style="width: 48px; height: 48px; font-size: 1.3rem;">
                                        <i class="ti ti-stack-2"></i>
                                    </div>
                                    <div class="text-muted fw-semibold text-uppercase" style="font-size: .68rem; letter-spacing: .05em;">Total Unit</div>
                                    <div class="fw-bold" style="font-size: 1.4rem;">
                                        {{ number(detailReport.details?.reduce((sum: number, d: any) => sum + Number(d.stock || 0), 0) || 0) }}
                                    </div>
                                    <div class="text-muted" style="font-size: .72rem;">stok sistem</div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="card border-0 h-100" style="border-radius: 12px; background: linear-gradient(135deg, rgba(15,118,110,0.1), rgba(17,94,89,0.05));">
                                <div class="card-body p-3 text-center">
                                    <div class="d-inline-flex align-items-center justify-content-center rounded-circle mb-2" style="width: 48px; height: 48px; font-size: 1.3rem; background: rgba(15,118,110,0.2); color: #0d9488;">
                                        <i class="ti ti-cash"></i>
                                    </div>
                                    <div class="text-muted fw-semibold text-uppercase" style="font-size: .68rem; letter-spacing: .05em;">Total Aset</div>
                                    <div class="fw-bold" style="font-size: 1.4rem; color: #0d9488;">{{ currency(detailReport.total_aset) }}</div>
                                    <div class="text-muted" style="font-size: .72rem;">nilai modal</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Detail Table -->
                    <div class="d-flex align-items-center gap-2 mb-3">
                        <i class="ti ti-list-details" style="font-size: 1rem; color: #0d9488;"></i>
                        <span class="fw-bold text-secondary text-uppercase" style="font-size: .78rem; letter-spacing: .05em;">Detail Produk</span>
                    </div>
                    <div class="border rounded-3 overflow-hidden" style="max-height: 400px; overflow-y: auto;">
                        <table class="table table-hover align-middle mb-0">
                            <thead class="bg-light sticky-top">
                                <tr>
                                    <th class="text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">#</th>
                                    <th class="text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Produk</th>
                                    <th class="text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Kategori</th>
                                    <th class="text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Satuan</th>
                                    <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Stok</th>
                                    <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Harga Modal</th>
                                    <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Nilai Aset</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(detail, index) in detailReport.details" :key="detail.id">
                                    <td class="text-muted">{{ Number(index) + 1 }}</td>
                                    <td>
                                        <div class="fw-semibold">{{ detail.outlet_inventory?.product?.name || '-' }}</div>
                                        <div class="text-muted" style="font-size: .72rem;">{{ detail.outlet_inventory?.product?.barcode || '-' }}</div>
                                    </td>
                                    <td>{{ detail.outlet_inventory?.product?.category?.name || '-' }}</td>
                                    <td>{{ detail.outlet_inventory?.product?.unit?.name || '-' }}</td>
                                    <td class="text-end fw-bold">{{ number(detail.stock) }}</td>
                                    <td class="text-end">{{ currency(detail.price) }}</td>
                                    <td class="text-end fw-bold" style="color: #0d9488;">
                                        {{ currency(Number(detail.stock) * Number(detail.price)) }}
                                    </td>
                                </tr>
                            </tbody>
                            <tfoot class="bg-light">
                                <tr>
                                    <td colspan="4" class="fw-bold">Total</td>
                                    <td class="text-end fw-bold">
                                        {{ number(detailReport.details?.reduce((sum: number, d: any) => sum + Number(d.stock || 0), 0) || 0) }}
                                    </td>
                                    <td></td>
                                    <td class="text-end fw-bold" style="color: #0d9488; font-size: 1rem;">
                                        {{ currency(detailReport.total_aset) }}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
            <div v-else-if="loadingDetail" class="modal-body p-5 text-center">
                <div class="spinner-border text-success mb-3" role="status"></div>
                <p class="text-muted mb-0">Memuat detail snapshot...</p>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            </div>
        </Modal>
    </Parent>
</template>

<style scoped>
.spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
</style>

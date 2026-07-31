<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import Modal from '../../../components/Modal.vue';
import Pagination from '../../../components/Pagination.vue';
import useAPI from '../../../composables/api';
import FingerprintSDK from '../../../helpers/FingerPrintSdk';
import toast from '../../../helpers/notify';
import { sessionStore } from '../../../stores/session';
import Parent from '../../Layout/Parent.vue';

const { getResource, postResource } = useAPI();
const session = sessionStore();

const currency = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const number = (value: number | string) =>
    new Intl.NumberFormat('id-ID').format(Number(value || 0));

const pendingReports = ref<any[]>([]);
const history = ref<any[]>([]);
const loadingPending = ref(false);
const loadingHistory = ref(false);
const selectedReport = ref<any>(null);
const decision = ref<'Valid' | 'Tidak Valid'>('Valid');
const verificationToken = ref('');
const verifiedEmployee = ref<any>(null);
const fingerprint = ref<any>(null);
const isScanning = ref(false);
const isVerifying = ref(false);
const isSaving = ref(false);
const search = ref('');
const page = ref(1);
const totalPage = ref(1);
const totalData = ref(0);
const detailAdjustment = ref<any>(null);

const selectedDifferences = computed(() => selectedReport.value?.details || []);

const loadPending = async () => {
    loadingPending.value = true;
    const response = await getResource('/penyesuaian-stock/pending', true);
    pendingReports.value = response?.data || [];
    loadingPending.value = false;
};

const loadHistory = async () => {
    loadingHistory.value = true;
    const params = new URLSearchParams({
        page: String(page.value),
        limit: '10',
        sort_by: 'tanggal',
        sort_order: 'desc',
    });

    if (search.value.trim()) {
        params.set('search', search.value.trim());
    }

    const response = await getResource(`/penyesuaian-stock?${params.toString()}`, true);
    history.value = response?.data?.data || [];
    totalPage.value = Number(response?.data?.total_page || 1);
    totalData.value = Number(response?.data?.total_data || 0);
    loadingHistory.value = false;
};

const resetVerification = async () => {
    verificationToken.value = '';
    verifiedEmployee.value = null;
    isScanning.value = false;
    isVerifying.value = false;
    session.clearFingerprint();
    await fingerprint.value?.stopCapture();
};

const openAdjustment = async (report: any) => {
    await resetVerification();
    selectedReport.value = report;
    decision.value = 'Valid';

    const modalElement = document.getElementById('adjust-stock-modal');
    if (modalElement) {
        // @ts-ignore
        new bootstrap.Modal(modalElement).show();
    }
};

const startFingerprintScan = async () => {
    await resetVerification();
    isScanning.value = true;

    if (!fingerprint.value) {
        fingerprint.value = new FingerprintSDK();
    }

    await fingerprint.value.startCapture();
};

const verifyFingerprint = async () => {
    if (!session.getFingerprint || isVerifying.value) {
        return;
    }

    isVerifying.value = true;
    isScanning.value = false;

    const response = await postResource('/penyesuaian-stock/verify-fingerprint', {
        fingerprint: session.getFingerprint,
    }, true);

    session.clearFingerprint();
    await fingerprint.value?.stopCapture();
    isVerifying.value = false;

    if (response?.status) {
        verifiedEmployee.value = response.data.karyawan;
        verificationToken.value = response.data.verification_token;
        toast.success(`Sidik jari terverifikasi: ${verifiedEmployee.value?.nama || '-'}`);
    } else {
        verificationToken.value = '';
        verifiedEmployee.value = null;
    }
};

watch(
    () => session.fingerprint,
    (value) => {
        if (value && selectedReport.value && !isVerifying.value) {
            verifyFingerprint();
        }
    }
);

const applyAdjustment = async () => {
    if (!selectedReport.value || !verificationToken.value) {
        toast.error('Scan sidik jari penanggung jawab terlebih dahulu.');
        return;
    }

    isSaving.value = true;
    const response = await postResource('/penyesuaian-stock', {
        stock_opname_outlet_id: selectedReport.value.id,
        status_tanggung_jawab: decision.value,
        fingerprint_verification_token: verificationToken.value,
    }, true);
    isSaving.value = false;

    if (!response?.status) {
        await resetVerification();
        return;
    }

    toast.success(response.message);
    await resetVerification();
    selectedReport.value = null;

    const modalElement = document.getElementById('adjust-stock-modal');
    if (modalElement) {
        // @ts-ignore
        bootstrap.Modal.getInstance(modalElement)?.hide();
    }

    await Promise.all([loadPending(), loadHistory()]);
};

const openHistoryDetail = async (item: any) => {
    const response = await getResource(`/penyesuaian-stock/${item.id}`, true);
    detailAdjustment.value = response?.data || null;

    if (detailAdjustment.value) {
        const modalElement = document.getElementById('adjustment-history-detail');
        if (modalElement) {
            // @ts-ignore
            new bootstrap.Modal(modalElement).show();
        }
    }
};

const setPage = async (value: number) => {
    page.value = value;
    await loadHistory();
};

const nextPage = () => setPage(Math.min(totalPage.value, page.value + 1));
const prevPage = () => setPage(Math.max(1, page.value - 1));
const submitSearch = async () => {
    page.value = 1;
    await loadHistory();
};

onMounted(async () => {
    fingerprint.value = new FingerprintSDK();
    await Promise.all([loadPending(), loadHistory()]);
});

onUnmounted(async () => {
    await fingerprint.value?.stopCapture();
    session.clearFingerprint();
    fingerprint.value = null;
});
</script>

<template>
    <Parent>
        <!-- Hero Section -->
        <div class="card border-0 shadow-sm mb-4" style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%); border-radius: 16px;">
            <div class="card-body p-4">
                <div class="row align-items-center">
                    <div class="col-lg-7">
                        <span class="badge bg-warning bg-opacity-25 text-warning fw-bold text-uppercase mb-2" style="font-size: .7rem; letter-spacing: .05em;">
                            <i class="ti ti-fingerprint me-1"></i> Stock Adjustment
                        </span>
                        <h2 class="text-white fw-bold mb-2">Penyesuaian Stok</h2>
                        <p class="text-white-50 mb-0" style="font-size: .9rem; line-height: 1.6;">
                            Validasi hasil stock opname sebelum stok sistem berubah. Setiap keputusan memerlukan verifikasi sidik jari penanggung jawab.
                        </p>
                    </div>
                    <div class="col-lg-5">
                        <div class="row g-3">
                            <div class="col-6">
                                <div class="card bg-primary bg-opacity-10 border-0 rounded-3">
                                    <div class="card-body p-3">
                                        <div class="d-flex align-items-center gap-3">
                                            <div class="d-flex align-items-center justify-content-center rounded-3 bg-warning bg-opacity-25 text-warning" style="width: 48px; height: 48px; font-size: 1.3rem;">
                                                <i class="ti ti-clock-hour-4"></i>
                                            </div>
                                            <div>
                                                <div class="text-white-50 fw-semibold text-uppercase" style="font-size: .68rem; letter-spacing: .05em;">Menunggu</div>
                                                <div class="text-white fw-bold" style="font-size: 1.6rem; line-height: 1.2;">{{ pendingReports.length }}</div>
                                                <div class="text-white-50" style="font-size: .72rem;">Laporan</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="card bg-primary bg-opacity-10 border-0 rounded-3">
                                    <div class="card-body p-3">
                                        <div class="d-flex align-items-center gap-3">
                                            <div class="d-flex align-items-center justify-content-center rounded-3 bg-primary bg-opacity-25 text-info" style="width: 48px; height: 48px; font-size: 1.3rem;">
                                                <i class="ti ti-history"></i>
                                            </div>
                                            <div>
                                                <div class="text-white-50 fw-semibold text-uppercase" style="font-size: .68rem; letter-spacing: .05em;">Riwayat</div>
                                                <div class="text-white fw-bold" style="font-size: 1.6rem; line-height: 1.2;">{{ totalData }}</div>
                                                <div class="text-white-50" style="font-size: .72rem;">Keputusan</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Pending Queue Section -->
        <div class="card border-0 shadow-sm mb-4" style="border-radius: 16px;">
            <div class="card-header bg-white border-bottom px-4 py-3">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center gap-3">
                        <span class="badge bg-warning fw-bold rounded-2" style="width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: .75rem;">01</span>
                        <div>
                            <h5 class="fw-bold mb-0">Antrean Penyesuaian</h5>
                            <p class="text-muted mb-0" style="font-size: .8rem;">Stock opname yang menunggu keputusan</p>
                        </div>
                    </div>
                    <button type="button" class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-2" @click="loadPending" :disabled="loadingPending">
                        <i class="ti ti-refresh" :class="{ 'spin': loadingPending }"></i>
                        <span>Muat Ulang</span>
                    </button>
                </div>
            </div>
            <div class="card-body p-4">
                <div v-if="loadingPending" class="text-center py-5">
                    <div class="spinner-border text-warning mb-3" role="status"></div>
                    <p class="text-muted mb-0">Memuat antrean...</p>
                </div>

                <div v-else-if="!pendingReports.length" class="text-center py-5">
                    <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 text-success mb-3" style="width: 64px; height: 64px; font-size: 2rem;">
                        <i class="ti ti-circle-check"></i>
                    </div>
                    <h5 class="fw-bold">Semua antrean sudah ditangani</h5>
                    <p class="text-muted">Tidak ada stock opname yang menunggu penyesuaian.</p>
                </div>

                <div v-else class="row g-3">
                    <div v-for="report in pendingReports" :key="report.id" class="col-xl-6">
                        <div class="card border h-100" style="border-radius: 14px; border-color: #e2e8f0;">
                            <div class="card-body p-4">
                                <div class="d-flex align-items-start justify-content-between mb-3">
                                    <div>
                                        <span class="badge bg-warning bg-opacity-15 text-dark fw-bold rounded-2 mb-1" style="font-size: .72rem; letter-spacing: .05em;">SO-{{ String(report.id).padStart(5, '0') }}</span>
                                        <div class="text-muted" style="font-size: .75rem;">
                                            {{ new Date(`${report.tanggal}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'medium' }) }}
                                        </div>
                                    </div>
                                    <div class="text-end p-2 rounded-3" :class="Number(report.selisih) < 0 ? 'bg-danger bg-opacity-10' : 'bg-success bg-opacity-10'">
                                        <div class="text-muted fw-semibold text-uppercase" style="font-size: .65rem; letter-spacing: .05em;">Selisih</div>
                                        <div class="fw-bold" :class="Number(report.selisih) < 0 ? 'text-danger' : 'text-success'" style="font-size: 1rem;">{{ currency(report.selisih) }}</div>
                                    </div>
                                </div>

                                <div class="d-flex align-items-center gap-2 p-2 bg-light rounded-3 mb-3">
                                    <i class="ti ti-building-store text-warning" style="font-size: 1.1rem;"></i>
                                    <span class="fw-semibold">{{ report.outlet?.name || 'Outlet' }}</span>
                                </div>

                                <div class="row g-2 mb-3">
                                    <div class="col-6">
                                        <div class="p-2 bg-light rounded-3">
                                            <div class="text-muted fw-semibold text-uppercase" style="font-size: .65rem; letter-spacing: .05em;">Sistem</div>
                                            <div class="fw-bold" style="font-size: .85rem;">{{ currency(report.total_aset_sistem) }}</div>
                                        </div>
                                    </div>
                                    <div class="col-6">
                                        <div class="p-2 bg-light rounded-3">
                                            <div class="text-muted fw-semibold text-uppercase" style="font-size: .65rem; letter-spacing: .05em;">Fisik</div>
                                            <div class="fw-bold" style="font-size: .85rem;">{{ currency(report.total_aset_stock_opname) }}</div>
                                        </div>
                                    </div>
                                </div>

                                <div class="p-2 bg-light rounded-3 mb-3">
                                    <div class="d-flex align-items-center gap-2 mb-2">
                                        <i class="ti ti-package text-warning"></i>
                                        <span class="fw-bold" style="font-size: .75rem; color: #475569;">{{ report.details?.length || 0 }} produk berbeda</span>
                                    </div>
                                    <div class="d-flex flex-column gap-1">
                                        <div
                                            v-for="detail in report.details?.slice(0, 2)"
                                            :key="detail.id"
                                            class="d-flex align-items-center justify-content-between p-1 bg-white rounded-2"
                                            style="font-size: .8rem;"
                                        >
                                            <span class="text-truncate me-2">{{ detail.outlet_inventory?.product?.name || '-' }}</span>
                                            <span class="fw-bold text-nowrap">
                                                {{ number(detail.stock_sistem) }}
                                                <i class="ti ti-arrow-right text-warning mx-1" style="font-size: .7rem;"></i>
                                                {{ number(detail.stock_stock_opname) }}
                                            </span>
                                        </div>
                                        <div v-if="report.details?.length > 2" class="text-center text-muted" style="font-size: .72rem;">
                                            +{{ report.details.length - 2 }} produk lainnya
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    class="btn btn-dark w-100 d-flex align-items-center justify-content-center gap-2"
                                    style="border-radius: 10px;"
                                    @click="openAdjustment(report)"
                                >
                                    <i class="ti ti-adjustments-check" style="font-size: 1.1rem;"></i>
                                    <span>Periksa & Beri Keputusan</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- History Section -->
        <div class="card border-0 shadow-sm" style="border-radius: 16px;">
            <div class="card-header bg-white border-bottom px-4 py-3">
                <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <div class="d-flex align-items-center gap-3">
                        <span class="badge bg-primary fw-bold rounded-2" style="width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: .75rem;">02</span>
                        <div>
                            <h5 class="fw-bold mb-0">Riwayat Keputusan</h5>
                            <p class="text-muted mb-0" style="font-size: .8rem;">Catatan penyesuaian stok yang telah diproses</p>
                        </div>
                    </div>
                    <div class="input-group" style="width: 300px;">
                        <input
                            v-model="search"
                            type="search"
                            class="form-control"
                            placeholder="Cari outlet..."
                            @keyup.enter="submitSearch"
                        />
                        <button class="btn btn-dark" type="button" @click="submitSearch">
                            <i class="ti ti-search"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="card-body p-0">
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0">
                        <thead class="bg-light">
                            <tr>
                                <th class="ps-4 text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Tanggal</th>
                                <th class="text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Outlet</th>
                                <th class="text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Operator</th>
                                <th class="text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Penanggung Jawab</th>
                                <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Selisih Aset</th>
                                <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Item</th>
                                <th class="text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Status</th>
                                <th class="text-end pe-4 text-muted fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="loadingHistory">
                                <td colspan="8" class="text-center py-5">
                                    <div class="spinner-border spinner-border-sm text-warning me-2" role="status"></div>
                                    Memuat riwayat...
                                </td>
                            </tr>
                            <tr v-else-if="!history.length">
                                <td colspan="8" class="text-center text-muted py-5">
                                    <i class="ti ti-database-off d-block mb-2" style="font-size: 2rem;"></i>
                                    Belum ada keputusan penyesuaian.
                                </td>
                            </tr>
                            <template v-else>
                                <tr v-for="item in history" :key="item.id">
                                    <td class="ps-4 fw-medium text-secondary">
                                        {{ new Date(`${item.tanggal}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'medium' }) }}
                                    </td>
                                    <td class="fw-semibold">
                                        {{ item.stock_opname?.outlet?.name || '-' }}
                                    </td>
                                    <td>{{ item.user?.username || '-' }}</td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="d-flex align-items-center justify-content-center rounded-3 bg-warning bg-opacity-15 text-warning" style="width: 36px; height: 36px; font-size: 1rem;">
                                                <i class="ti ti-fingerprint"></i>
                                            </div>
                                            <div>
                                                <div class="fw-semibold" style="font-size: .85rem;">{{ item.penanggung_jawab?.nama || '-' }}</div>
                                                <div class="text-muted" style="font-size: .72rem;">{{ item.penanggung_jawab?.nip || '-' }}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="text-end fw-semibold" :class="Number(item.selisih) < 0 ? 'text-danger' : 'text-success'">
                                        {{ currency(item.selisih) }}
                                    </td>
                                    <td class="text-center">
                                        <span class="badge bg-light text-dark fw-bold rounded-2" style="font-size: .8rem;">
                                            {{ number(item.details_count || 0) }}
                                        </span>
                                    </td>
                                    <td>
                                        <span
                                            class="badge fw-bold rounded-2"
                                            :class="item.status_tanggung_jawab === 'Valid'
                                                ? 'bg-success bg-opacity-15 text-success'
                                                : 'bg-danger bg-opacity-15 text-danger'"
                                        >
                                            <i :class="item.status_tanggung_jawab === 'Valid' ? 'ti ti-check' : 'ti ti-x'" class="me-1"></i>
                                            {{ item.status_tanggung_jawab }}
                                        </span>
                                    </td>
                                    <td class="text-end pe-4">
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                                            @click="openHistoryDetail(item)"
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

        <!-- Adjustment Modal -->
        <Modal
            modal_id="adjust-stock-modal"
            title="Keputusan Penyesuaian Stok"
            modalClass="modal-xl"
            :static="true"
        >
            <div v-if="selectedReport" class="modal-body p-0">
                <!-- Modal Header -->
                <div class="p-4 rounded-top" style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%);">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
                        <div>
                            <span class="badge bg-warning bg-opacity-25 text-warning fw-bold rounded-2 mb-1" style="font-size: .68rem; letter-spacing: .05em;">SO-{{ String(selectedReport.id).padStart(5, '0') }}</span>
                            <h4 class="text-white fw-bold mb-1">{{ selectedReport.outlet?.name }}</h4>
                            <span class="text-white-50" style="font-size: .8rem;">
                                {{ new Date(`${selectedReport.tanggal}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'long' }) }}
                                &middot; {{ selectedReport.user?.username }}
                            </span>
                        </div>
                        <div class="text-end p-3 rounded-3" :class="Number(selectedReport.selisih) < 0 ? 'bg-danger bg-opacity-25' : 'bg-success bg-opacity-25'">
                            <div class="text-white-50 fw-semibold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Selisih Aset</div>
                            <div class="fw-bold" :class="Number(selectedReport.selisih) < 0 ? 'text-danger' : 'text-success'" style="font-size: 1.3rem;">{{ currency(selectedReport.selisih) }}</div>
                        </div>
                    </div>
                </div>

                <div class="p-4">
                    <div class="row g-4">
                        <!-- Left: Table -->
                        <div class="col-lg-7">
                            <div class="d-flex align-items-center gap-2 mb-3">
                                <i class="ti ti-list-details text-warning" style="font-size: 1rem;"></i>
                                <span class="fw-bold text-secondary text-uppercase" style="font-size: .78rem; letter-spacing: .05em;">Detail Selisih Produk</span>
                            </div>
                            <div class="border rounded-3 overflow-hidden" style="max-height: 400px; overflow-y: auto;">
                                <table class="table table-hover align-middle mb-0">
                                    <thead class="bg-light sticky-top">
                                        <tr>
                                            <th class="text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Produk</th>
                                            <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Sistem</th>
                                            <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Fisik</th>
                                            <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Koreksi</th>
                                            <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Nilai</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="detail in selectedDifferences" :key="detail.id">
                                            <td>
                                                <div class="fw-semibold" style="font-size: .85rem;">{{ detail.outlet_inventory?.product?.name || '-' }}</div>
                                                <div class="text-muted" style="font-size: .72rem;">{{ detail.catatan || 'Tanpa catatan' }}</div>
                                            </td>
                                            <td class="text-center">{{ number(detail.stock_sistem) }}</td>
                                            <td class="text-center">{{ number(detail.stock_stock_opname) }}</td>
                                            <td class="text-center">
                                                <span class="badge fw-bold rounded-2" :class="Number(detail.selisih) > 0 ? 'bg-success bg-opacity-15 text-success' : 'bg-danger bg-opacity-15 text-danger'">
                                                    {{ Number(detail.selisih) > 0 ? '+' : '' }}{{ number(detail.selisih) }}
                                                </span>
                                            </td>
                                            <td class="text-end fw-semibold">
                                                {{ currency(Number(detail.selisih) * Number(detail.price)) }}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- Right: Decision -->
                        <div class="col-lg-5">
                            <!-- Decision Options -->
                            <div class="card border-0 bg-light rounded-3 mb-3">
                                <div class="card-body p-3">
                                    <div class="d-flex align-items-center gap-2 mb-3">
                                        <i class="ti ti-git-decision text-warning" style="font-size: 1rem;"></i>
                                        <span class="fw-bold text-secondary text-uppercase" style="font-size: .78rem; letter-spacing: .05em;">Keputusan</span>
                                    </div>
                                    <div class="d-flex flex-column gap-2">
                                        <label class="card border-2 cursor-pointer mb-0" :class="decision === 'Valid' ? 'border-warning bg-warning bg-opacity-10' : 'border-light'" style="border-radius: 12px; transition: all .2s ease;">
                                            <input v-model="decision" type="radio" value="Valid" class="d-none" />
                                            <div class="card-body p-3 d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center rounded-3 bg-success bg-opacity-15 text-success" style="width: 40px; height: 40px; font-size: 1.2rem;">
                                                    <i class="ti ti-circle-check"></i>
                                                </div>
                                                <div>
                                                    <div class="fw-bold" style="font-size: .88rem;">Valid</div>
                                                    <div class="text-muted" style="font-size: .72rem;">Terapkan stok fisik ke sistem</div>
                                                </div>
                                            </div>
                                        </label>
                                        <label class="card border-2 cursor-pointer mb-0" :class="decision === 'Tidak Valid' ? 'border-warning bg-warning bg-opacity-10' : 'border-light'" style="border-radius: 12px; transition: all .2s ease;">
                                            <input v-model="decision" type="radio" value="Tidak Valid" class="d-none" />
                                            <div class="card-body p-3 d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center justify-content-center rounded-3 bg-danger bg-opacity-15 text-danger" style="width: 40px; height: 40px; font-size: 1.2rem;">
                                                    <i class="ti ti-circle-x"></i>
                                                </div>
                                                <div>
                                                    <div class="fw-bold" style="font-size: .88rem;">Tidak Valid</div>
                                                    <div class="text-muted" style="font-size: .72rem;">Tutup laporan, stok tidak berubah</div>
                                                </div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <!-- Fingerprint -->
                            <div class="card border-2 rounded-3 mb-3" :class="verifiedEmployee ? 'border-success bg-success bg-opacity-10' : (isScanning || isVerifying ? 'border-warning bg-warning bg-opacity-10' : 'border-warning border-dashed bg-warning bg-opacity-10')">
                                <div class="card-body p-3 d-flex flex-column align-items-center text-center gap-2" style="min-height: 200px; justify-content: center;">
                                    <template v-if="verifiedEmployee">
                                        <div class="d-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-25 text-success mb-2" style="width: 56px; height: 56px; font-size: 1.5rem;">
                                            <i class="ti ti-fingerprint"></i>
                                        </div>
                                        <div>
                                            <div class="text-success fw-bold text-uppercase" style="font-size: .72rem; letter-spacing: .05em;">Terverifikasi</div>
                                            <div class="fw-bold" style="font-size: .95rem;">{{ verifiedEmployee.nama }}</div>
                                            <div class="text-muted" style="font-size: .78rem;">NIP {{ verifiedEmployee.nip }}</div>
                                        </div>
                                        <button type="button" class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1" @click="startFingerprintScan">
                                            <i class="ti ti-refresh"></i> Scan Ulang
                                        </button>
                                    </template>
                                    <template v-else>
                                        <div class="d-flex align-items-center justify-content-center rounded-circle bg-warning bg-opacity-25 text-warning mb-2" :class="{ 'animate-pulse': isScanning || isVerifying }" style="width: 56px; height: 56px; font-size: 1.5rem;">
                                            <i class="ti ti-fingerprint"></i>
                                        </div>
                                        <div v-if="isScanning" class="fw-bold text-warning">Menunggu sidik jari...</div>
                                        <div v-else-if="isVerifying" class="fw-bold text-warning">Memverifikasi identitas...</div>
                                        <div v-else>
                                            <div class="fw-bold" style="font-size: .95rem;">Verifikasi Penanggung Jawab</div>
                                            <div class="text-muted" style="font-size: .78rem;">Wajib sebelum keputusan dapat disimpan</div>
                                        </div>
                                        <button
                                            v-if="!isScanning && !isVerifying"
                                            type="button"
                                            class="btn btn-warning d-flex align-items-center gap-2 fw-bold"
                                            @click="startFingerprintScan"
                                        >
                                            <i class="ti ti-fingerprint"></i> Mulai Scan
                                        </button>
                                        <button
                                            v-else-if="isScanning"
                                            type="button"
                                            class="btn btn-sm btn-outline-secondary"
                                            @click="resetVerification"
                                        >
                                            Batalkan
                                        </button>
                                    </template>
                                </div>
                            </div>

                            <!-- Warning -->
                            <div class="alert mb-0 d-flex align-items-start gap-2" :class="decision === 'Valid' ? 'alert-warning' : 'alert-secondary'" style="font-size: .78rem; border-radius: 10px;">
                                <i :class="decision === 'Valid' ? 'ti ti-alert-triangle' : 'ti ti-info-circle'" style="font-size: 1rem; margin-top: .1rem;"></i>
                                <span v-if="decision === 'Valid'">
                                    {{ selectedDifferences.length }} produk akan diubah. Tindakan ini dicatat permanen.
                                </span>
                                <span v-else>
                                    Tidak ada inventory yang diubah. Laporan ditutup sebagai Tidak Valid.
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button
                    type="button"
                    class="btn btn-secondary"
                    data-bs-dismiss="modal"
                    :disabled="isSaving"
                    @click="resetVerification"
                >
                    Batal
                </button>
                <button
                    type="button"
                    class="btn btn-warning px-4 fw-bold"
                    :disabled="!verificationToken || isSaving"
                    @click="applyAdjustment"
                >
                    <span v-if="isSaving" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="ti ti-lock-check me-2"></i>
                    Simpan Keputusan
                </button>
            </div>
        </Modal>

        <!-- History Detail Modal -->
        <Modal
            modal_id="adjustment-history-detail"
            title="Detail Penyesuaian Stock"
            modalClass="modal-xl"
        >
            <div v-if="detailAdjustment" class="modal-body p-0">
                <!-- Modal Header -->
                <div class="p-4 rounded-top" style="background: linear-gradient(135deg, #1e293b 0%, #334155 100%);">
                    <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
                        <div>
                            <span class="badge bg-info bg-opacity-25 text-info fw-bold rounded-2 mb-1" style="font-size: .68rem; letter-spacing: .05em;">Detail Penyesuaian</span>
                            <h4 class="text-white fw-bold mb-1">{{ detailAdjustment.stock_opname?.outlet?.name || '-' }}</h4>
                            <span class="text-white-50" style="font-size: .8rem;">
                                {{ new Date(`${detailAdjustment.tanggal}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'long' }) }}
                            </span>
                        </div>
                        <div class="text-end d-flex align-items-center gap-3">
                            <div>
                                <div class="text-white-50 fw-semibold text-uppercase" style="font-size: .68rem; letter-spacing: .05em;">Penanggung Jawab</div>
                                <div class="text-white fw-bold">{{ detailAdjustment.penanggung_jawab?.nama || '-' }}</div>
                                <div class="text-white-50" style="font-size: .75rem;">NIP {{ detailAdjustment.penanggung_jawab?.nip || '-' }}</div>
                            </div>
                            <span
                                class="badge fw-bold rounded-2 p-2"
                                :class="detailAdjustment.status_tanggung_jawab === 'Valid'
                                    ? 'bg-success bg-opacity-25 text-success'
                                    : 'bg-danger bg-opacity-25 text-danger'"
                                style="font-size: .85rem;"
                            >
                                <i :class="detailAdjustment.status_tanggung_jawab === 'Valid' ? 'ti ti-check' : 'ti ti-x'" class="me-1"></i>
                                {{ detailAdjustment.status_tanggung_jawab }}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="p-4">
                    <div v-if="detailAdjustment.details?.length">
                        <div class="d-flex align-items-center gap-2 mb-3">
                            <i class="ti ti-list-details text-warning" style="font-size: 1rem;"></i>
                            <span class="fw-bold text-secondary text-uppercase" style="font-size: .78rem; letter-spacing: .05em;">Detail Perubahan Stok</span>
                        </div>
                        <div class="border rounded-3 overflow-hidden">
                            <table class="table table-hover align-middle mb-0">
                                <thead class="bg-light">
                                    <tr>
                                        <th class="text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Produk</th>
                                        <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Stok Sebelum</th>
                                        <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Stok Setelah</th>
                                        <th class="text-center text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Selisih</th>
                                        <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Harga</th>
                                        <th class="text-end text-muted fw-bold text-uppercase" style="font-size: .7rem; letter-spacing: .05em;">Nilai Selisih</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="detail in detailAdjustment.details" :key="detail.id">
                                        <td class="fw-semibold">
                                            {{ detail.outlet_inventory?.product?.name || '-' }}
                                        </td>
                                        <td class="text-center">{{ number(detail.stock_sebelum) }}</td>
                                        <td class="text-center">{{ number(detail.stock_setelah) }}</td>
                                        <td class="text-center">
                                            <span class="badge fw-bold rounded-2" :class="Number(detail.selisih) > 0 ? 'bg-success bg-opacity-15 text-success' : 'bg-danger bg-opacity-15 text-danger'">
                                                {{ Number(detail.selisih) > 0 ? '+' : '' }}{{ number(detail.selisih) }}
                                            </span>
                                        </td>
                                        <td class="text-end">{{ currency(detail.price) }}</td>
                                        <td class="text-end fw-semibold" :class="Number(detail.nilai_selisih) < 0 ? 'text-danger' : 'text-success'">
                                            {{ currency(detail.nilai_selisih) }}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div v-else class="text-center py-5">
                        <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-secondary bg-opacity-10 text-muted mb-3" style="width: 64px; height: 64px; font-size: 2rem;">
                            <i class="ti ti-lock-off"></i>
                        </div>
                        <h5 class="fw-bold">Tidak ada stok yang disesuaikan</h5>
                        <p class="text-muted">Laporan diputuskan Tidak Valid sehingga inventory tetap.</p>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            </div>
        </Modal>
    </Parent>
</template>

<style scoped>
.cursor-pointer {
    cursor: pointer;
}

.border-dashed {
    border-style: dashed !important;
}

.animate-pulse {
    animation: pulse 1.5s infinite;
}

@keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.08); }
}

.spin {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
</style>

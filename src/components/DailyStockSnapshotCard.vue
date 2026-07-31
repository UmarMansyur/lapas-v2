<script setup lang="ts">
import { ref, watch } from 'vue';
import useAPI from '../composables/api';

type SnapshotState = {
    ready: boolean;
    existing: boolean;
    loading: boolean;
    detailCount: number;
    totalStock: number;
    totalAsset: number;
};

const props = defineProps<{
    outletId?: number | string | null;
    reportDate?: string;
}>();

const emit = defineEmits<{
    (event: 'state-change', state: SnapshotState): void;
}>();

const { getResource } = useAPI();
const snapshot = ref<any>(null);
const loading = ref(false);
const error = ref('');
const showDetails = ref(false);
let requestSequence = 0;

const currency = (value: number | string) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const number = (value: number | string) =>
    new Intl.NumberFormat('id-ID').format(Number(value || 0));

const publishState = () => {
    emit('state-change', {
        ready: Boolean(snapshot.value?.ready),
        existing: Boolean(snapshot.value?.existing),
        loading: loading.value,
        detailCount: Number(snapshot.value?.detail_count || 0),
        totalStock: Number(snapshot.value?.total_stock || 0),
        totalAsset: Number(snapshot.value?.total_aset || 0),
    });
};

const loadSnapshot = async () => {
    const outletId = Number(props.outletId || 0);
    const sequence = ++requestSequence;

    snapshot.value = null;
    error.value = '';
    showDetails.value = false;

    if (!outletId) {
        loading.value = false;
        publishState();
        return;
    }

    loading.value = true;
    publishState();

    const params = new URLSearchParams({
        outlet_id: String(outletId),
    });

    if (props.reportDate) {
        params.set('report_date', props.reportDate);
    }

    const response = await getResource(`/save-stock-harian/preview?${params.toString()}`, true);

    if (sequence !== requestSequence) {
        return;
    }

    if (response?.status) {
        snapshot.value = response.data;
    } else {
        error.value = 'Preview stok tidak dapat dimuat. Silakan coba kembali.';
    }

    loading.value = false;
    publishState();
};

watch(
    [() => props.outletId, () => props.reportDate],
    loadSnapshot,
    { immediate: true }
);
</script>

<template>
    <section class="snapshot-panel" :class="{ 'is-existing': snapshot?.existing }">
        <div class="snapshot-panel__stripe"></div>

        <div class="snapshot-panel__content">
            <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
                <div class="d-flex align-items-center gap-3">
                    <div class="snapshot-panel__icon">
                        <i class="ti ti-building-warehouse"></i>
                    </div>
                    <div>
                        <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                            <h6 class="mb-0">Snapshot stok harian outlet</h6>
                            <span v-if="snapshot?.existing" class="badge bg-success-subtle text-success">
                                Sudah dilaporkan
                            </span>
                            <span v-else-if="snapshot?.ready" class="badge bg-warning-subtle text-warning-emphasis">
                                Akan disimpan
                            </span>
                        </div>
                        <p class="text-muted small mb-0">
                            Nilai aset memakai harga modal produk dan dikunci saat setoran berhasil.
                        </p>
                    </div>
                </div>

                <button
                    v-if="snapshot?.items?.length"
                    type="button"
                    class="btn btn-sm btn-outline-secondary"
                    @click="showDetails = !showDetails"
                >
                    <i class="ti me-1" :class="showDetails ? 'ti-chevron-up' : 'ti-list-details'"></i>
                    {{ showDetails ? 'Tutup detail' : 'Lihat detail' }}
                </button>
            </div>

            <div v-if="!outletId" class="snapshot-panel__empty">
                <i class="ti ti-map-pin-search"></i>
                <span>Pilih cabang untuk memuat posisi stok hari ini.</span>
            </div>

            <div v-else-if="loading" class="snapshot-panel__metrics" aria-live="polite">
                <div v-for="item in 3" :key="item" class="snapshot-skeleton"></div>
            </div>

            <div v-else-if="error" class="alert alert-danger mt-3 mb-0 d-flex align-items-center justify-content-between">
                <span><i class="ti ti-alert-circle me-2"></i>{{ error }}</span>
                <button type="button" class="btn btn-sm btn-outline-danger" @click="loadSnapshot">Coba lagi</button>
            </div>

            <div v-else-if="snapshot && !snapshot.ready" class="alert alert-warning mt-3 mb-0">
                <i class="ti ti-package-off me-2"></i>
                Outlet belum mempunyai inventory. Setoran belum dapat diproses.
            </div>

            <template v-else-if="snapshot?.ready">
                <div class="snapshot-panel__metrics">
                    <div class="snapshot-metric">
                        <span>Produk tercatat</span>
                        <strong>{{ number(snapshot.detail_count) }}</strong>
                        <small>baris inventory</small>
                    </div>
                    <div class="snapshot-metric">
                        <span>Total unit</span>
                        <strong>{{ number(snapshot.total_stock) }}</strong>
                        <small>stok sistem</small>
                    </div>
                    <div class="snapshot-metric snapshot-metric--asset">
                        <span>Total aset</span>
                        <strong>{{ currency(snapshot.total_aset) }}</strong>
                        <small>{{ snapshot.existing ? 'snapshot tersimpan' : 'estimasi hari ini' }}</small>
                    </div>
                </div>

                <div v-if="showDetails" class="snapshot-table-wrap">
                    <table class="table table-sm align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Produk</th>
                                <th class="text-end">Stok</th>
                                <th class="text-end">Harga modal</th>
                                <th class="text-end">Nilai aset</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in snapshot.items" :key="item.outlet_inventory_id">
                                <td>
                                    <div class="fw-semibold">{{ item.product_name }}</div>
                                    <small class="text-muted">{{ item.unit_name || 'Tanpa satuan' }}</small>
                                </td>
                                <td class="text-end">{{ number(item.stock) }}</td>
                                <td class="text-end">{{ currency(item.price) }}</td>
                                <td class="text-end fw-semibold">{{ currency(item.subtotal) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>
        </div>
    </section>
</template>

<style scoped>
.snapshot-panel {
    --snapshot-accent: #f59e0b;
    position: relative;
    overflow: hidden;
    margin-bottom: 1.5rem;
    border: 1px solid #e8edf3;
    border-radius: 16px;
    background:
        linear-gradient(115deg, rgba(245, 158, 11, 0.06), transparent 34%),
        #fff;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.06);
}

.snapshot-panel.is-existing {
    --snapshot-accent: #16a34a;
    background:
        linear-gradient(115deg, rgba(22, 163, 74, 0.06), transparent 34%),
        #fff;
}

.snapshot-panel__stripe {
    position: absolute;
    inset: 0 auto 0 0;
    width: 5px;
    background: var(--snapshot-accent);
}

.snapshot-panel__content {
    padding: 1.25rem 1.35rem 1.25rem 1.6rem;
}

.snapshot-panel__icon {
    display: grid;
    width: 48px;
    height: 48px;
    place-items: center;
    flex: 0 0 48px;
    border-radius: 14px;
    color: #fff;
    background: #172033;
    font-size: 1.45rem;
    box-shadow: 0 8px 18px rgba(23, 32, 51, 0.18);
}

.snapshot-panel__empty {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    margin-top: 1rem;
    padding: 0.9rem 1rem;
    border: 1px dashed #cbd5e1;
    border-radius: 12px;
    color: #64748b;
    background: rgba(248, 250, 252, 0.8);
}

.snapshot-panel__empty i {
    font-size: 1.25rem;
}

.snapshot-panel__metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.8rem;
    margin-top: 1.1rem;
}

.snapshot-metric,
.snapshot-skeleton {
    min-height: 92px;
    padding: 0.9rem 1rem;
    border: 1px solid #e7ecf2;
    border-radius: 13px;
    background: rgba(248, 250, 252, 0.82);
}

.snapshot-metric {
    display: flex;
    flex-direction: column;
}

.snapshot-metric span,
.snapshot-metric small {
    color: #64748b;
}

.snapshot-metric strong {
    margin: 0.2rem 0;
    color: #172033;
    font-size: 1.2rem;
}

.snapshot-metric--asset {
    border-color: color-mix(in srgb, var(--snapshot-accent) 28%, #e7ecf2);
    background: color-mix(in srgb, var(--snapshot-accent) 6%, #fff);
}

.snapshot-skeleton {
    background: linear-gradient(90deg, #f1f5f9 25%, #e7edf4 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: shimmer 1.2s infinite;
}

.snapshot-table-wrap {
    max-height: 330px;
    overflow: auto;
    margin-top: 1rem;
    border: 1px solid #e8edf3;
    border-radius: 12px;
}

.snapshot-table-wrap thead {
    position: sticky;
    top: 0;
    z-index: 1;
    background: #f8fafc;
}

.snapshot-table-wrap th,
.snapshot-table-wrap td {
    padding: 0.7rem 0.85rem;
    white-space: nowrap;
}

@keyframes shimmer {
    to {
        background-position: -200% 0;
    }
}

@media (max-width: 767.98px) {
    .snapshot-panel__metrics {
        grid-template-columns: 1fr;
    }
}
</style>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useQueryClient } from '@tanstack/vue-query';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import router from '../../../router';
import { sessionStore } from '../../../stores/session';
import Parent from '../../Layout/Parent.vue';

interface CountItem {
    outlet_inventory_id: number;
    product_id: number;
    product_name: string;
    barcode: string | null;
    category_name: string | null;
    unit_name: string | null;
    stock: number;
    stock_fisik: number | string | null;
    catatan: string;
}

const session = sessionStore();
const { getResource, postResource } = useAPI();
const queryClient = useQueryClient();

const localDate = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

const reportDate = ref(localDate());
const items = ref<CountItem[]>([]);
const search = ref('');
const loading = ref(true);
const saving = ref(false);

const outletName = computed(() => session.active_outlet?.name || 'Outlet aktif');
const currentUsername = computed(() => session.user?.username || '-');

const visibleItems = computed(() => {
    const keyword = search.value.trim().toLowerCase();
    if (!keyword) return items.value;
    return items.value.filter((item) =>
        [item.product_name, item.barcode, item.category_name, item.unit_name]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(keyword))
    );
});

const isCounted = (item: CountItem) =>
    item.stock_fisik !== '' &&
    item.stock_fisik !== null &&
    Number.isInteger(Number(item.stock_fisik)) &&
    Number(item.stock_fisik) >= 0;

const completedCount = computed(() => items.value.filter(isCounted).length);
const progress = computed(() =>
    items.value.length ? Math.round((completedCount.value / items.value.length) * 100) : 0
);

const canSubmit = computed(() =>
    items.value.length > 0 && completedCount.value === items.value.length
);

const formatNumber = (value: number) => new Intl.NumberFormat('id-ID').format(value);

const loadForm = async () => {
    loading.value = true;
    const outletId = session.active_outlet?.id;

    if (!outletId) {
        loading.value = false;
        toast.error('Outlet aktif belum dipilih.');
        return;
    }

    const response = await getResource(
        `/cashier-stock-opname/preview?outlet_id=${outletId}`,
        true
    );

    const sourceItems = response?.data?.items || [];
    items.value = sourceItems.map((item: any) => ({
        ...item,
        stock_fisik: item.stock ?? 0,
        catatan: '',
    }));
    loading.value = false;
};

const normalizeCount = (item: CountItem) => {
    if (item.stock_fisik === '' || item.stock_fisik === null) return;
    item.stock_fisik = Math.max(0, Math.trunc(Number(item.stock_fisik) || 0));
};

const resetCounts = () => {
    items.value.forEach((item) => {
        item.stock_fisik = item.stock;
        item.catatan = '';
    });
    search.value = '';
};

const saveStockOpname = async () => {
    if (!canSubmit.value || !session.active_outlet?.id) {
        toast.error('Lengkapi hasil hitung seluruh produk.');
        return;
    }

    saving.value = true;
    const response = await postResource('/cashier-stock-opname', {
        outlet_id: session.active_outlet.id,
        tanggal: reportDate.value,
        details: items.value.map((item) => ({
            outlet_inventory_id: item.outlet_inventory_id,
            stock_fisik: Number(item.stock_fisik),
            catatan: item.catatan.trim() || null,
        })),
    }, true);
    saving.value = false;

    if (response?.status) {
        toast.success(response.message);
        await queryClient.invalidateQueries({ queryKey: ['cashier-stock-opname'] });
        await router.push({ name: 'Outlet Stock Opname' });
    }
};

onMounted(loadForm);
</script>

<template>
    <Parent>
        <BreadCrumb
            title="Stock Opname"
            subtitle="Lembar hitung fisik seluruh produk outlet"
        >
            <button type="button" class="btn btn-outline-secondary" @click="$router.back()">
                <i class="ti ti-arrow-left me-1"></i>
                Kembali
            </button>
        </BreadCrumb>

        <section class="count-hero">
            <div class="count-hero__content">
                <div class="count-hero__copy">
                    <span class="count-hero__eyebrow">LEMBAR HITUNG / {{ outletName }}</span>
                    <h2>Hitung stok fisik</h2>
                    <p>
                        Isi jumlah stok fisik yang sebenarnya untuk setiap produk.
                        Gunakan kolom pencarian untuk menemukan produk dengan cepat.
                    </p>
                </div>
                <div class="count-hero__stats">
                    <div class="stat-box">
                        <span>Penanggung Jawab</span>
                        <strong>{{ currentUsername }}</strong>
                    </div>
                    <div class="stat-box">
                        <span>Total Produk</span>
                        <strong>{{ items.length }}</strong>
                    </div>
                    <div class="stat-box">
                        <span>Tanggal</span>
                        <strong>{{ new Date(`${reportDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}</strong>
                    </div>
                </div>
            </div>
        </section>

        <section class="count-sheet">
            <header class="count-sheet__header">
                <div class="count-sheet__title">
                    <span class="step-tag">01</span>
                    <div>
                        <h5>Daftar Produk</h5>
                        <p class="mb-0">Masukkan jumlah stok fisik untuk setiap produk.</p>
                    </div>
                </div>
                <div class="count-sheet__controls">
                    <div class="input-group product-search">
                        <span class="input-group-text"><i class="ti ti-search"></i></span>
                        <input
                            v-model="search"
                            type="search"
                            class="form-control"
                            placeholder="Cari nama, barcode, kategori..."
                            aria-label="Cari produk"
                        />
                    </div>
                </div>
            </header>

            <div v-if="loading" class="sheet-state">
                <div class="sheet-state__spinner"></div>
                <span>Menyiapkan lembar hitung...</span>
            </div>

            <div v-else-if="!items.length" class="sheet-state sheet-state--empty">
                <i class="ti ti-package-off"></i>
                <strong>Belum ada produk untuk dihitung</strong>
                <span>Pastikan inventory sudah ditambahkan ke outlet ini.</span>
            </div>

            <template v-else>
                <div class="table-responsive count-table-wrap">
                    <table class="table count-table align-middle mb-0">
                        <thead>
                            <tr>
                                <th class="line-column">No.</th>
                                <th>Produk</th>
                                <th>Kategori / Satuan</th>
                                <th class="physical-column">Stok Fisik <span class="text-danger">*</span></th>
                                <th>Catatan</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="item in visibleItems"
                                :key="item.outlet_inventory_id"
                                :class="{ 'is-complete': isCounted(item) }"
                            >
                                <td class="line-number">
                                    {{ String(items.indexOf(item) + 1).padStart(2, '0') }}
                                </td>
                                <td>
                                    <div class="product-info">
                                        <strong>{{ item.product_name }}</strong>
                                        <small>{{ item.barcode || 'Tanpa barcode' }}</small>
                                    </div>
                                </td>
                                <td>
                                    <div class="category-info">
                                        <span>{{ item.category_name || 'Tanpa kategori' }}</span>
                                        <small>{{ item.unit_name || 'Tanpa satuan' }}</small>
                                    </div>
                                </td>
                                <td>
                                    <div class="physical-input-wrap">
                                        <input
                                            v-model.number="item.stock_fisik"
                                            type="number"
                                            min="0"
                                            step="1"
                                            inputmode="numeric"
                                            class="form-control physical-input"
                                            :aria-label="`Stok fisik ${item.product_name}`"
                                            @change="normalizeCount(item)"
                                        />
                                        <i v-if="isCounted(item)" class="ti ti-check"></i>
                                    </div>
                                </td>
                                <td>
                                    <input
                                        v-model="item.catatan"
                                        type="text"
                                        maxlength="1000"
                                        class="form-control note-input"
                                        placeholder="Opsional"
                                        :aria-label="`Catatan ${item.product_name}`"
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </template>

            <footer v-if="items.length" class="count-sheet__footer">
                <div class="progress-block">
                    <div class="progress-block__label">
                        <span>Kelengkapan hitung</span>
                        <strong>{{ completedCount }} / {{ items.length }} produk</strong>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
                    </div>
                </div>
                <div class="footer-actions">
                    <button type="button" class="btn btn-light" :disabled="saving" @click="resetCounts">
                        <i class="ti ti-refresh me-1"></i>
                        Reset
                    </button>
                    <button
                        type="button"
                        class="btn btn-primary save-button"
                        :disabled="!canSubmit || saving"
                        @click="saveStockOpname"
                    >
                        <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                        <i v-else class="ti ti-device-floppy me-2"></i>
                        Simpan {{ formatNumber(items.length) }} Produk
                    </button>
                </div>
            </footer>
        </section>
    </Parent>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

.count-hero {
    position: relative;
    overflow: hidden;
    margin-bottom: 1.25rem;
    padding: 0;
    border-radius: 16px;
    background: linear-gradient(135deg, #0c1220 0%, #1a2744 50%, #1e3a5f 100%);
    box-shadow: 0 20px 40px rgba(12, 18, 32, 0.25);
}

.count-hero::before {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(ellipse at 85% 15%, rgba(59, 130, 246, 0.15), transparent 50%),
        radial-gradient(ellipse at 15% 85%, rgba(245, 158, 11, 0.1), transparent 50%);
    content: '';
    pointer-events: none;
}

.count-hero::after {
    position: absolute;
    inset: 0;
    opacity: 0.04;
    background-image: repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 20px),
        repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 20px);
    content: '';
    pointer-events: none;
}

.count-hero__content {
    position: relative;
    z-index: 1;
    padding: 2rem 2.25rem;
}

.count-hero__eyebrow {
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

.count-hero__copy h2 {
    margin: 0.5rem 0 0.6rem;
    color: #fff;
    font-family: 'Plus Jakarta Sans', Georgia, serif;
    font-size: clamp(1.5rem, 2.5vw, 2.25rem);
    font-weight: 800;
}

.count-hero__copy p {
    max-width: 600px;
    margin: 0;
    color: #94a3b8;
    font-size: 0.88rem;
    line-height: 1.6;
}

.count-hero__copy p strong {
    color: #fbbf24;
}

.count-hero__stats {
    display: flex;
    gap: 1px;
    margin-top: 1.5rem;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    overflow: hidden;
}

.stat-box {
    flex: 1;
    display: flex;
    flex-direction: column;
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
    font-size: 1rem;
    font-weight: 700;
}

.count-sheet {
    border: 1px solid #e5eaf0;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
    overflow: hidden;
}

.step-tag {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #1e3a5f, #2563eb);
    color: #fff;
    font-size: 0.72rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    flex-shrink: 0;
}

.count-sheet h5 {
    margin: 0;
    color: #1e293b;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 1rem;
    font-weight: 700;
}

.count-sheet p {
    margin: 0;
    color: #64748b;
    font-size: 0.82rem;
}

.count-sheet__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1.5rem;
    padding: 1.35rem 1.75rem;
    border-bottom: 1px solid #f1f5f9;
}

.count-sheet__title {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
}

.product-search {
    width: min(100%, 300px);
}

.product-search .input-group-text {
    background: #f8fafc;
    border-color: #e2e8f0;
}

.sheet-state {
    display: flex;
    min-height: 300px;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    color: #64748b;
}

.sheet-state__spinner {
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

.sheet-state--empty {
    flex-direction: column;
}

.sheet-state--empty i {
    color: #cbd5e1;
    font-size: 2.5rem;
}

.count-table-wrap {
    max-height: 520px;
    overflow: auto;
}

.count-table thead {
    position: sticky;
    top: 0;
    z-index: 2;
}

.count-table th {
    padding: 0.75rem 0.85rem;
    border-bottom: 2px solid #e2e8f0;
    color: #64748b;
    background: #f8fafc;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 0.7rem;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
}

.count-table td {
    padding: 0.7rem 0.85rem;
    border-color: #f1f5f9;
}

.count-table tbody tr {
    transition: all 180ms ease;
}

.count-table tbody tr:hover {
    background: #f8fafc;
}

.count-table tbody tr.is-complete {
    background: #f0fdf4;
}

.product-info,
.category-info {
    display: flex;
    flex-direction: column;
}

.product-info strong {
    color: #1e293b;
    font-size: 0.88rem;
    font-weight: 600;
}

.product-info small {
    margin-top: 0.15rem;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.72rem;
}

.category-info span {
    color: #475569;
    font-size: 0.82rem;
}

.category-info small {
    color: #94a3b8;
    font-size: 0.72rem;
}

.line-column {
    width: 56px;
}

.line-number {
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
}

.physical-column {
    width: 140px;
}

.physical-input-wrap {
    position: relative;
}

.physical-input {
    min-width: 100px;
    padding-right: 2.2rem;
    border: 2px solid #3b82f6;
    border-radius: 8px;
    background: #eff6ff;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.9rem;
    font-weight: 700;
    text-align: center;
}

.physical-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
    background: #fff;
}

.physical-input-wrap i {
    position: absolute;
    top: 50%;
    right: 0.6rem;
    color: #059669;
    transform: translateY(-50%);
}

.note-input {
    min-width: 180px;
    border-color: #e2e8f0;
    border-radius: 8px;
    font-size: 0.82rem;
}

.note-input:focus {
    border-color: #94a3b8;
}

.count-sheet__footer {
    display: flex;
    position: sticky;
    bottom: 0;
    z-index: 3;
    justify-content: space-between;
    align-items: center;
    gap: 2rem;
    padding: 1rem 1.75rem;
    border-top: 1px solid #e2e8f0;
    background: #fff;
    box-shadow: 0 -8px 24px rgba(15, 23, 42, 0.06);
}

.progress-block {
    width: min(100%, 380px);
}

.progress-block__label {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.4rem;
    color: #64748b;
    font-size: 0.76rem;
}

.progress-block__label strong {
    color: #1e293b;
    font-weight: 700;
}

.progress-track {
    height: 6px;
    border-radius: 3px;
    background: #e2e8f0;
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    border-radius: 3px;
    background: linear-gradient(90deg, #3b82f6, #2563eb);
    transition: width 300ms ease;
}

.footer-actions {
    display: flex;
    gap: 0.65rem;
}

.save-button {
    min-width: 190px;
    border-radius: 10px;
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    border: none;
    font-weight: 700;
    box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.save-button:hover:not(:disabled) {
    box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
    transform: translateY(-1px);
}

.save-button:disabled {
    opacity: 0.6;
    box-shadow: none;
}

@media (max-width: 767.98px) {
    .count-hero__content {
        padding: 1.4rem;
    }

    .count-sheet__header,
    .count-sheet__footer {
        flex-direction: column;
        align-items: stretch;
    }

    .count-sheet__title {
        flex-direction: column;
        gap: 0.5rem;
    }

    .product-search,
    .progress-block {
        width: 100%;
    }

    .footer-actions {
        display: grid;
        grid-template-columns: 1fr 1.3fr;
    }

    .save-button {
        min-width: 0;
    }
}
</style>

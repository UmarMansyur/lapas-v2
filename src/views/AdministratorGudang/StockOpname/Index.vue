<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import DeleteButton from '../../../components/DeleteButton.vue';
import router from '../../../router';
import ModalEdit from './ModalEdit.vue';
import useAPI from '../../../composables/api';
import toast from '../../../helpers/notify';
import { useQueryClient } from '@tanstack/vue-query';

const stockOpname = ref<any>({});
const { getResource } = useAPI();
const queryClient = useQueryClient();
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['stock-opname'], '/stock-opname');

const setStockOpname = (item: any) => {
	stockOpname.value = item;
}

const goToStockOpname = () => {
	stockOpname.value = {
		name: '',
		id: ''
	}
	router.push({
		name: 'Stock Opname Create'
	})
}

const saveStock = async () => {
	const res = await getResource('/stock-opname/save-stock');
	if (res?.status) {
		toast.success('Berhasil menyimpan stok!');
		queryClient.invalidateQueries({ queryKey: ['stock-opname'] });
	}
}

const formatNumber = (value: number) => new Intl.NumberFormat('id-ID').format(Number(value || 0));
const formatCurrency = (value: number) =>
	new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(Number(value || 0));

const formatDate = (value: string) =>
	new Date(value).toLocaleDateString('id-ID', {
		year: 'numeric',
		month: 'short',
		day: '2-digit'
	});

const isEditable = (item: any) =>
	new Date(item.created_at) > new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) && !item.is_saved;

</script>

<template>
	<Parent>
		<BreadCrumb title="Stok Opname" subtitle="Catatan stok opname gudang">
			<div class="page-btn gap-2 d-flex">
				<button type="button" class="btn btn-primary" @click="goToStockOpname">
					<i class="ti ti-circle-plus me-1"></i>
					Tambah
				</button>
				<button type="button" class="btn btn-success" @click="saveStock">
					<i class="ti ti-check me-1"></i>
					Simpan Stok Harian
				</button>
			</div>
		</BreadCrumb>

		<section class="gudang-hero">
			<div class="gudang-hero__content">
				<span class="gudang-hero__eyebrow">INVENTORY CONTROL / GUDANG</span>
				<h2>Stok Opname Gudang</h2>
				<p>
					Kelola catatan stok opname produk di gudang. Stok yang sudah disimpan akan menjadi
					referensi stok harian.
				</p>
			</div>
		</section>

		<ModalEdit :data="stockOpname"></ModalEdit>

		<DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
			:totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
			:totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
				{ key: 'created_at', label: 'Tanggal', sort: 'created_at' },
				{ key: 'username', label: 'Operator', sort: 'username' },
				{ key: 'barcode', label: 'Barcode', sort: 'barcode' },
				{ key: 'product_name', label: 'Produk', sort: 'product_name' },
				{ key: 'product_sale_price', label: 'Harga', sort: 'product_sale_price', className: 'text-end' },
				{ key: 'stock_system', label: 'Stok Sistem', sort: 'stock_system', className: 'text-center' },
				{ key: 'current_stock', label: 'Stok Fisik', sort: 'current_stock', className: 'text-center' },
				{ key: 'difference', label: 'Selisih', sort: 'difference', className: 'text-center' },
				{ key: 'notes', label: 'Catatan', sort: 'notes' },
				{ key: 'is_saved', label: 'Status', sort: 'is_saved', className: 'text-center' },
				{ key: 'action', label: 'Aksi', sort: '', className: 'text-end' }
			]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
			<tr v-for="(item, index) in data" :key="index">
				<td>
					<div class="date-cell">
						<div class="date-icon">
							<i class="ti ti-calendar-event"></i>
						</div>
						<span>{{ formatDate(item.created_at) }}</span>
					</div>
				</td>
				<td>
					<span class="operator-name">{{ item.username }}</span>
				</td>
				<td>
					<span class="barcode-text">{{ item.barcode || '-' }}</span>
				</td>
				<td>
					<span class="product-name">{{ item.product_name }}</span>
				</td>
				<td class="text-end">
					<span class="currency-text">Rp {{ formatCurrency(item.product_sale_price) }}</span>
				</td>
				<td class="text-center">
					<span class="stock-badge stock-system">{{ formatNumber(item.stock_system) }}</span>
				</td>
				<td class="text-center">
					<span class="stock-badge stock-physical">{{ formatNumber(item.current_stock) }}</span>
				</td>
				<td class="text-center">
					<span
						class="diff-badge"
						:class="{
							'diff-zero': Number(item.difference) === 0,
							'diff-minus': Number(item.difference) < 0,
							'diff-plus': Number(item.difference) > 0,
						}"
					>
						{{ Number(item.difference) > 0 ? '+' : '' }}{{ formatNumber(item.difference) }}
					</span>
				</td>
				<td>
					<span class="note-text">{{ item.notes || '-' }}</span>
				</td>
				<td class="text-center">
					<span v-if="item.is_saved" class="status-badge status-saved">
						<i class="ti ti-check"></i> Tersimpan
					</span>
					<span v-else class="status-badge status-pending">
						<i class="ti ti-clock"></i> Belum
					</span>
				</td>
				<td class="text-end">
					<div class="action-group" v-if="isEditable(item)">
						<button type="button" class="btn btn-sm btn-outline-primary" data-bs-toggle="modal" data-bs-target="#stock-opname"
							@click="setStockOpname(item)">
							<i class="ti ti-edit"></i>
						</button>
						<DeleteButton :endpoint="`/stock-opname/${item.id}`" queryKey="stock-opname"></DeleteButton>
					</div>
					<div class="action-group" v-else>
						<button type="button" class="btn btn-sm btn-outline-secondary" disabled>
							<i class="ti ti-edit"></i>
						</button>
						<button type="button" class="btn btn-sm btn-outline-secondary" disabled>
							<i class="ti ti-trash"></i>
						</button>
					</div>
				</td>
			</tr>
		</DataTable>
	</Parent>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

.gudang-hero {
    position: relative;
    overflow: hidden;
    margin-bottom: 1.25rem;
    padding: 2rem 2.25rem;
    border-radius: 16px;
    background: linear-gradient(135deg, #0c1220 0%, #1a2744 50%, #1e3a5f 100%);
    box-shadow: 0 20px 40px rgba(12, 18, 32, 0.25);
}

.gudang-hero::before {
    position: absolute;
    inset: 0;
    background:
        radial-gradient(ellipse at 80% 20%, rgba(59, 130, 246, 0.12), transparent 50%),
        radial-gradient(ellipse at 20% 80%, rgba(245, 158, 11, 0.08), transparent 50%);
    content: '';
    pointer-events: none;
}

.gudang-hero::after {
    position: absolute;
    inset: 0;
    opacity: 0.04;
    background-image: repeating-linear-gradient(0deg, #fff 0 1px, transparent 1px 20px),
        repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 20px);
    content: '';
    pointer-events: none;
}

.gudang-hero__content {
    position: relative;
    z-index: 1;
}

.gudang-hero__eyebrow {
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

.gudang-hero__content h2 {
    margin: 0.5rem 0 0.5rem;
    color: #fff;
    font-family: 'Plus Jakarta Sans', Georgia, serif;
    font-size: clamp(1.4rem, 2.2vw, 2rem);
    font-weight: 800;
}

.gudang-hero__content p {
    max-width: 600px;
    margin: 0;
    color: #94a3b8;
    font-size: 0.85rem;
    line-height: 1.6;
}

.date-cell {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

.date-icon {
    display: grid;
    width: 32px;
    height: 32px;
    place-items: center;
    border-radius: 7px;
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
    color: #2563eb;
    font-size: 0.9rem;
}

.date-cell span {
    color: #1e293b;
    font-size: 0.82rem;
    font-weight: 500;
}

.operator-name {
    color: #475569;
    font-size: 0.82rem;
    font-weight: 500;
}

.barcode-text {
    color: #64748b;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
}

.product-name {
    color: #1e293b;
    font-size: 0.85rem;
    font-weight: 600;
}

.currency-text {
    color: #475569;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.8rem;
}

.stock-badge {
    display: inline-flex;
    min-width: 48px;
    justify-content: center;
    padding: 0.25rem 0.5rem;
    border-radius: 6px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.82rem;
    font-weight: 600;
}

.stock-system {
    background: #f1f5f9;
    color: #475569;
}

.stock-physical {
    background: #eff6ff;
    color: #1e40af;
}

.diff-badge {
    display: inline-flex;
    min-width: 48px;
    justify-content: center;
    padding: 0.25rem 0.5rem;
    border-radius: 20px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.78rem;
    font-weight: 700;
}

.diff-zero {
    background: #f1f5f9;
    color: #64748b;
}

.diff-minus {
    background: #fef2f2;
    color: #dc2626;
}

.diff-plus {
    background: #f0fdf4;
    color: #16a34a;
}

.note-text {
    color: #64748b;
    font-size: 0.8rem;
}

.status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.28rem 0.6rem;
    border-radius: 6px;
    font-size: 0.72rem;
    font-weight: 700;
}

.status-saved {
    background: #ecfdf5;
    color: #065f46;
}

.status-saved i {
    color: #10b981;
}

.status-pending {
    background: #fffbeb;
    color: #92400e;
}

.status-pending i {
    color: #f59e0b;
}

.action-group {
    display: flex;
    gap: 0.35rem;
    justify-content: flex-end;
}

.action-group .btn {
    padding: 0.35rem 0.5rem;
    border-radius: 6px;
}

@media (max-width: 767.98px) {
    .gudang-hero {
        padding: 1.4rem;
    }
}
</style>

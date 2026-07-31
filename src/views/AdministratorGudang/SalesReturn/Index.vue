<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalReturn from './ModalReturn.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import router from '../../../router';
const sale = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['sale-return'], '/sale-return?is_warehouse=true');

const setProduct = (item: any) => {
	sale.value = item;
}

async function setItem(item: any) {
	if (item) {
		sale.value = item;
	}
	sessionStorage.setItem('sales_return', JSON.stringify(sale.value));
}

const goToStore = async (item?: any) => {
	if (item) {
		setItem(item);
	} else {
		sale.value = {};
		sessionStorage.removeItem('sales_return');
	}
	router.push({
		name: 'Store Sales Return'
	});
}

</script>

<template>
	<Parent>
		<BreadCrumb title="Retur Penjualan" subtitle="Manajemen Retur Penjualan">
			<div class="page-btn gap-2 d-flex">
				<button type="button" class="btn btn-primary" @click="goToStore(undefined)">
					<i class="ti ti-circle-plus me-1"></i>
					Tambah Retur Penjualan
				</button>
				<ModalReturn :sale="sale"></ModalReturn>
			</div>
		</BreadCrumb>
		<DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
			:totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
			:totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
				{ key: 'invoice_return', label: 'No. Retur', sort: 'invoice_return' },
				{ key: 'return_date', label: 'Tanggal Retur', sort: 'created_at' },
				{ key: 'quantity', label: 'Jumlah', sort: 'quantity', className: 'justify-content-end' },
				{ key: 'nominal', label: 'Nominal', sort: 'nominal', className: 'justify-content-end' },
				{ key: 'note', label: 'Keterangan', sort: '' },
				{ key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
			]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
			<tr v-for="(item, index) in data" :key="index">
				<td>{{ item.invoice_return }}</td>
				<td>
					{{ new Date(item.created_at).toLocaleDateString('id-ID', {
						year: 'numeric',
						month: 'long',
						day: '2-digit'
					}) }}
				</td>
				<td class="text-end">
					{{ new Intl.NumberFormat('id-ID', {
						style: 'decimal',
						maximumFractionDigits: 0
					}).format(item.quantity) }}
				</td>
				<td class="text-end">Rp. {{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					maximumFractionDigits: 0
				}).format(item.total) }}</td>
				<td>{{ item.notes ? item.notes : '-' }}</td>
				<td class="text-center d-flex gap-2 justify-content-center">
					<button type="button" class="btn btn-white p-2" data-bs-toggle="modal" data-bs-target="#modal-sale-return"
						@click="setProduct(item)">
						<i class="ti ti-eye fs-16"></i>
					</button>
					<button type="button" class="btn btn-white p-2" @click="goToStore(item)">
						<i class="ti ti-pencil fs-16"></i>
					</button>

				</td>
			</tr>

		</DataTable>
	</Parent>
</template>

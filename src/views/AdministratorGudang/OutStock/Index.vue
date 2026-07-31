<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalStockOpname from './ModalStockOpname.vue';
import DeleteButton from '../../../components/DeleteButton.vue';
const stockOpname = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['out-stock'], '/out-stock');


const clearStockOpname = () => {
	stockOpname.value = {
		name: '',
		id: ''
	}
}

const setStockOpname = (item: any) => {
	stockOpname.value = item;
}

</script>

<template>
	<Parent>
		<BreadCrumb title="Out Stock" subtitle="Out Stock">
			<div class="page-btn gap-2 d-flex">
				<button type="button" data-bs-toggle="modal" data-bs-target="#out-stock-product" class="btn btn-primary"
					@click="clearStockOpname">
					<i class="ti ti-circle-plus me-1"></i>
					Tambah
				</button>
				<ModalStockOpname :data="stockOpname" @refresh-value="clearStockOpname"></ModalStockOpname>

			</div>
		</BreadCrumb>
		<DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
			:totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
			:totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
				{ key: 'created_at', label: 'Tanggal', sort: 'created_at' },
				{ key: 'username', label: 'Nama Operator', sort: 'username' },
				{ key: 'barcode', label: 'Barcode', sort: 'barcode' },
				{ key: 'product_name', label: 'Nama Produk', sort: 'product_name' },
				{ key: 'sort', label: 'Jumlah', sort: 'sort', className: 'text-center' },
				{ key: 'price', label: 'Harga Jual', sort: 'price', className: 'text-center' },
				{ key: 'notes', label: 'Catatan', sort: 'notes', className: 'text-center' },
				{ key: 'action', label: 'Aksi', sort: '', className: 'text-center' }
			]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
			<tr v-for="(item, index) in data" :key="index">
				<td>
					{{ new Date(item.created_at).toLocaleDateString('id-ID', {
						year: 'numeric',
						month: 'long',
						day: '2-digit'
					}) }}
				</td>
				<td>{{ item.username }}</td>
				<td>{{ item.barcode ? item.barcode : '-' }}</td>
				<td>{{ item.product_name }}</td>
				<td class="text-center">
					{{ new Intl.NumberFormat('id-ID', {
						style: 'decimal',
						currency: 'IDR'
					}).format(item.stock) }}
				</td>
				<td class="text-center">
					Rp.
					{{ new Intl.NumberFormat('id-ID', {
						style: 'decimal',
						currency: 'IDR'
					}).format(item.price) }}
				</td>
				<td class="text-center">
					{{ item.notes ? item.notes : '-' }}
				</td>
				<td class="text-center gap-2 d-flex justify-content-center">
					<template v-if="new Date(item.created_at) > new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)">
						<button type="button" class="btn btn-white p-2" data-bs-toggle="modal" data-bs-target="#out-stock-product"
							@click="setStockOpname(item)">
							<i class="ti ti-edit fs-16"></i>
						</button>
						<DeleteButton :endpoint="`/out-stock/${item.id}`" queryKey="out-stock"></DeleteButton>
					</template>
					<template v-else>
						<button type="button" class="btn btn-white p-2" disabled>
							<i class="ti ti-edit fs-16"></i>
						</button>
						<button type="button" class="btn btn-white p-2" disabled>
							<i class="ti ti-trash fs-16"></i>
						</button>
					</template>
				</td>
			</tr>
		</DataTable>
	</Parent>
</template>
<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
import { useRoute } from 'vue-router';
import { ref } from 'vue';

const params = useRoute().params as any;
const { baseURL, getResource } = useAPI();
const { refresh, setFilter, meta, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['stock-opname'], '/laba-rugi-cabang?outlet_id=' + params.id);

const outlet = ref<any>({});
const loadOutlet = async () => {
	const response = await getResource('/outlet/' + params.id, true);
	if (response) {
		outlet.value = response.data;
	}
};


loadOutlet();

const dateRange = ref<any>([]);
const endpoint = ref<string>('');

const filterDate = () => {
	if (dateRange.value === null || dateRange.value.length === 0) {
		refresh();
		return;
	}
	const startDate = dateRange.value[0].toLocaleDateString('en-CA');
	const endDate = dateRange.value[1].toLocaleDateString('en-CA');
	endpoint.value = `start_date=${startDate}&end_date=${endDate}`;
	setFilter(endpoint.value);
};

const exportData = () => {
	let url = `${baseURL}/api/export-laba-rugi?outlet_id=${params.id}`;
	if (dateRange.value && dateRange.value.length > 0) {
		const startDate = dateRange.value[0].toLocaleDateString('en-CA');
		const endDate = dateRange.value[1].toLocaleDateString('en-CA');
		url += `&start_date=${startDate}&end_date=${endDate}`;
	}
	window.open(url, '_blank');
};

</script>

<template>
	<Parent>
		<BreadCrumb :title="`Laba Rugi Penjualan ${outlet?.name} / ${outlet?.block_name}`"
			subtitle="Laba Rugi Penjualan">
			<div class="page-btn gap-2 d-flex">
				<button class="btn btn-success d-flex align-items-center gap-1" @click="exportData">
					<i class="ti ti-file-spreadsheet fs-16"></i> Export Data
				</button>
			</div>
		</BreadCrumb>
		<div class="row">
			<div class="col-sm-4 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-info rounded-circle">
							<span>
								<i class="ti ti-chart-pie fs-20 text-white"></i>
							</span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_profit) }}</span>
							</h5>
							<p class="mb-0">Total Keuntungan Warung</p>
						</div>
					</div>
				</div>
			</div>
			<div class="col-sm-4 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-warning rounded-circle">
							<span>
								<i class="ti ti-chart-pie fs-20 text-white"></i>
							</span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_cost) }}</span>
							</h5>
							<p class="mb-0">Total Modal</p>
						</div>
					</div>
				</div>
			</div>
			<div class="col-sm-4 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-success rounded-circle">
							<span>
								<i class="ti ti-chart-pie fs-20 text-white"></i>
							</span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_price) }}</span>
							</h5>
							<p class="mb-0">Total Penjualan</p>
						</div>
					</div>
				</div>
			</div>

		</div>
		<DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
			:totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
			:totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
				{ key: 'product_name', label: 'Nama Produk', sort: '' },
				{ key: 'unit_name', label: 'Satuan', sort: '' },
				{ key: 'unit_name', label: 'Harga Beli', sort: '' },
				{ key: 'unit_name', label: 'Harga Jual', sort: '' },
				{ key: 'total_quantity', label: 'Jumlah Terjual', sort: '' },
				{ key: 'total_quantity', label: 'Jumlah Retur', sort: '' },
				{ key: 'total_price', label: 'Total Penjualan', sort: '' },
				{ key: 'total_cost', label: 'Modal', sort: '' },
				{ key: 'profit', label: 'Keuntungan', sort: '' },
			]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">

			<tr v-for="(item, index) in data" :key="index">
				<td>{{ item.product_name }}</td>
				<td>{{ item.unit_name }}</td>
				<td>{{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.purchase_price) }}</td>
				<td>{{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.price) }}</td>
				<td>{{ item.total_quantity }}</td>
				<td>{{ item.jumlah_retur }}</td>
				<td>Rp. {{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.total_price) }}</td>
				<td>Rp. {{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.total_cost) }}</td>
				<td>Rp. {{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.profit) }}</td>
			</tr>
			<template #button>
				<div>
					<VueDatePicker v-model="dateRange" range :enable-time-picker="false"
						@update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
				</div>
			</template>
		</DataTable>


	</Parent>
</template>
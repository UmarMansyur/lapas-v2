<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
import { useQueryClient } from '@tanstack/vue-query';
import toast from '../../../helpers/notify';
import { useRoute } from 'vue-router';
import { ref } from 'vue';

const params = useRoute().params as any;
const { meta, refresh, setFilter, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['stock-opname'], '/outlet-stock-opname?outlet_id=' + params.id);


const {baseURL, getResource, deleteResource } = useAPI();

const queryClient = useQueryClient();



const exportDataStock = () => {
	window.open(`${baseURL}/api/export-outlet-stock/${params.id}`);
}

const outlet = ref<any>({});
const loadOutlet = async () => {
	const response = await getResource('/outlet/' + params.id, true);
	if (response) {
		outlet.value = response.data;
	}
};

const saveStock = async () => {
    document.getElementById("layer")!.style.display = "flex";
	const response = await getResource('/save-stock/' + params.id, true);
    document.getElementById("layer")!.style.display = "none";

	if (response.status) {
		toast.success('Stok berhasil disimpan');
	}
	queryClient.invalidateQueries({ queryKey: ['stock-opname'] });
}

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

const deleteStockOpname = async (item: any) => {
	await deleteResource('/outlet-stock-opname/' + item.id, true);
	await queryClient.invalidateQueries({ queryKey: ['stock-opname'] });
}



</script>

<template>
	<Parent>
		<BreadCrumb :title="`Stok Opname ${outlet?.name} / ${outlet?.block_name}`" subtitle="Stok Opname">
			<div class="page-btn gap-2 d-flex">
				<button type="button" class="btn btn-success" @click="exportDataStock">
					<i class="ti ti-file-type-xls"></i>
					Export Data
				</button>
				<button type="button" class="btn btn-secondary" @click="saveStock">
					<i class="ti ti-device-floppy"></i>
					Simpan Stok 
				</button>
			</div>
		</BreadCrumb>
		<div class="row">
			<div class="col-12 my-2">
				<div class="alert alert-info">
					Pastikan ketika menyimpan stok, stok akhir telah di isi dengan benar!
				</div>
			</div>
		</div>
		<div class="row">
			<div class="col-xl-6 col-sm-6 col-6 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg">
							<span><img src="/assets/img/icons/dash1.svg" alt="img"></span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_penjualan) }}</span>
							</h5>
							<p class="mb-0">Total Penjualan Warung Hari Ini</p>
						</div>
					</div>
				</div>
			</div>
			<div class="col-xl-6 col-sm-6 col-6 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-danger p-3 rounded-circle d-flex justify-content-center align-items-center" style="width: 50px; height: 50px;">
							<i class="ti ti-clipboard-list fs-24"></i>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_selisih) }}</span>
							</h5>
							<p class="mb-0">Total Selisih</p>
						</div>
					</div>
				</div>
			</div>
			<div class="col-xl-6 col-sm-6 col-6 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-info p-3 rounded-circle d-flex justify-content-center align-items-center" style="width: 50px; height: 50px;">
							<i class="ti ti-clipboard-list fs-24"></i>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_retur_penjualan_hari_ini) }}</span>
							</h5>
							<p class="mb-0">Total Retur Penjualan Hari Ini</p>
						</div>
					</div>
				</div>
			</div>
			<div class="col-xl-6 col-sm-6 col-6 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-success p-3 rounded-circle d-flex justify-content-center align-items-center" style="width: 50px; height: 50px;">
							<i class="ti ti-cash fs-24"></i>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp.
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(Math.abs(meta.total_selisih) + meta.total_penjualan) }}</span>
							</h5>
							<p class="mb-0">Total Setoran Warung Hari Ini</p>
						</div>
					</div>
				</div>
			</div>
		</div>
		<DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
			:totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
			:totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
				
				{ key: 'tanggal', label: 'Tanggal', sort: '' },
				{ key: 'name', label: 'Nama Produk', sort: '' },
				{ key: 'unit_name', label: 'Satuan', sort: '' },
				{ key: 'harga', label: 'Harga', sort: '' },
				{ key: 'harga', label: 'Stok Sistem', sort: '' },
				{ key: 'selish', label: 'Selisih', sort: '' },
				// { key: 'stock_akhir', label: 'Stok Terjual', sort: '' },
				{ key: 'stock_akhir', label: 'Stok Fisik', sort: '' },
				{ key: 'action', label: 'Aksi', sort: '' },
			]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
			<tr v-for="item in data" :key="item.id">
				<td>
					{{ new Date(item.created_at).toLocaleDateString('id-ID', {
						year: 'numeric',
						month: '2-digit',
						day: '2-digit',
					}) }}
				</td>
				<td>{{ item.product.name }}</td>
				<td>{{ item.product?.unit.name }}</td>
				<td>
					Rp. {{ new Intl.NumberFormat('id-ID', {
						style: 'decimal',
						currency: 'IDR',
					}).format(item.product.sale_price) }}
				</td>
				<td>{{ new Intl.NumberFormat('id-ID', {
						style: 'decimal',
						currency: 'IDR',
					}).format(item.stock_system) }}
				</td>
				<td>{{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.difference) }}</td>
				<!-- <td>{{ new Intl.NumberFormat('id-ID', {
					style: 'decimal',
					currency: 'IDR',
				}).format(item.qty_sold) }}</td> -->
				<td>
					{{ item.current_stock }}
				</td>
				<td>
					<button type="button" class="btn btn-white p-2 btn-sm" @click="deleteStockOpname(item)"
						>
						<i class="ti ti-trash"></i>
					</button>
				</td>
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

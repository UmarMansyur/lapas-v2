<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import {  ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import useAPI from '../../../composables/api';
const { meta, data, refresh, setSearch, search, setPage, setFilter, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['sales'], '/sales-recap');

const dateRange = ref<any>([]);
const endpoint = ref<string>('');
const { baseURL } = useAPI();
const filterDate = () => {
    if (dateRange.value === null || dateRange.value.length === 0) {
        refresh();
        endpoint.value = '';
        setFilter('');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    endpoint.value = `start_date=${startDate}&end_date=${endDate}`;
    setFilter(endpoint.value);
};


const exportData = () => {
    if (!dateRange.value || dateRange.value.length === 0) {
        alert('Silahkan pilih rentang tanggal terlebih dahulu!');
        return;
    }
    const startDate = dateRange.value[0].toLocaleDateString('en-CA');
    const endDate = dateRange.value[1].toLocaleDateString('en-CA');
    const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
        account_id: '2'
    });
    const url = new URL(`${baseURL}/api/sales-recap-export`);
    url.search = params.toString();
    window.open(url.toString(), '_blank');
};

</script>

<template>
    <Parent>
        <BreadCrumb title="Rekap Data Penjualan Gudang" subtitle="Rekap Data Penjualan Gudang Diambil Berdasarkan Total Transfer Barang ke Cabang"></BreadCrumb>
        <div class="row">
            <div class="col-sm-4 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-success rounded-circle">
							<span>
								<i class="ti ti-file-report fs-20 text-white"></i>
							</span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp. 
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_penjualan) }}</span>
							</h5>
							<p class="mb-0">Total Penjualan</p>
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
								}).format(meta.total_modal) }}</span>
							</h5>
							<p class="mb-0">Total Modal</p>
						</div>
					</div>
				</div>
			</div>
			<div class="col-sm-4 d-flex">
				<div class="card dash-widget w-100">
					<div class="card-body d-flex align-items-center">
						<div class="dash-widgetimg bg-info rounded-circle">
							<span>
								<i class="ti ti-graph fs-20 text-white"></i>
							</span>
						</div>
						<div class="dash-widgetcontent">
							<h5 class="mb-1">Rp. 
								<span class="counters" data-count="307144.00"> {{ new Intl.NumberFormat('id-ID', {
									style: 'decimal',
									currency: 'IDR',
								}).format(meta.total_profit) }}</span>
							</h5>
							<p class="mb-0">Profit</p>
						</div>
					</div>
				</div>
			</div>
		</div>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'product_name', label: 'Nama Produk', sort: 'product_name' },
                { key: 'quantity', label: 'Jumlah Terjual', sort: 'quantity_sales' },
                { key: 'user', label: 'Harga Beli', sort: 'cost_price' },
                { key: 'item', label: 'Harga Jual', sort: 'sale_price' },
                { key: 'item', label: 'Modal', sort: 'modal' },
                { key: 'item', label: 'Total', sort: 'sub_total' },
                { key: 'item', label: 'Profit', sort: 'profit' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index" class="fs-12">
                <td>{{ item.product_name }}</td>
                <td>{{ new Intl.NumberFormat('id-ID').format(item.quantity_sales) }}</td>
                <td> Rp. {{ new Intl.NumberFormat('id-ID').format(item.cost_price) }}</td>
                <td> Rp. {{ new Intl.NumberFormat('id-ID').format(item.sale_price) }}</td>
                <td> Rp. {{ new Intl.NumberFormat('id-ID').format(item.modal) }}</td>
                <td> Rp. {{ new Intl.NumberFormat('id-ID').format(item.sub_total) }}</td>
                <td> Rp. {{ new Intl.NumberFormat('id-ID').format(item.profit) }}</td>

            </tr>
            <template #button>
                <div class="d-flex gap-2">
                    <VueDatePicker v-model="dateRange" range :enable-time-picker="false"
                        @update:model-value="filterDate" :auto-apply="true" placeholder="Pilih Rentang Tanggal" />
					<button type="button" class="btn btn-success" @click="exportData">
						<i class="ti ti-export"></i> Export 
					</button>
                </div>
            </template>
        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>
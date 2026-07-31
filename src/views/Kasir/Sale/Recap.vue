<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
import { sessionStore } from '../../../stores/session';
import { ref } from 'vue';
const session = sessionStore();
const { data, setSearch, refresh, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy, setFilter } = usePagination(['sales'], '/outlet-sale-recap?outlet_id=' + session.active_outlet?.id);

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

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Penjualan" subtitle="Manajemen Data Penjualan"></BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'product_name', label: 'Nama Produk', sort: 'product_name' },
                { key: 'barcode', label: 'Barcode', sort: 'barcode' },
                { key: 'unit_name', label: 'Satuan', sort: 'unit_name' },
                { key: 'category_name', label: 'Kategori', sort: 'category_name' },
                { key: 'price', label: 'Harga Satuan', sort: 'price', className: 'justify-content-end' },
                { key: 'total_quantity', label: 'Jumlah Terjual', sort: 'total_quantity', className: 'justify-content-end' },
                { key: 'total_price', label: 'Total Penjualan', sort: 'total_price', className: 'justify-content-end' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">

            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.product_name }}</td>
                <td>{{ item.barcode }}</td>
                <td>{{ item.unit_name }}</td>
                <td>{{ item.category_name }}</td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal' }).format(item.price) }}
                </td>
                <td class="text-end">{{ item.total_quantity }}</td>
                <td class="text-end">
                    Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal' }).format(item.total_price) }}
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

<style scoped lang="css"></style>
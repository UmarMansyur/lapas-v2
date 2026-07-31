<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import DataTable from '../../../components/DataTable.vue';
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['analisis-stok'], '/analisis-stok');

const exportData = () => {
    let url = `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/export-analisis-stok?`;
    if (search.value) {
        url += `search=${search.value}&`;
    }
    window.open(url, '_blank');
};


</script>

<template>
    <Parent>
        <BreadCrumb title="Analisis Stok" subtitle="Analisis Stok Produk">
            <div class="page-btn gap-2 d-flex">
                <button class="btn btn-success" @click="exportData" v-if="data && data.length > 0">
                    <i class="ti ti-file-spreadsheet me-1"></i>Export Excel
                </button>
            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'barcode', label: 'Barcode/Kode Batang', sort: 'barcode' },
                { key: 'name', label: 'Nama Produk', sort: 'name' },
                { key: 'category', label: 'Kategori', sort: 'category' },
                { key: 'unit', label: 'Satuan', sort: 'unit' },
                { key: 'price', label: 'Harga Beli', sort: 'price' },
                { key: 'sale_price', label: 'Harga Jual', sort: 'sale_price' },
                { key: 'stock', label: 'Stok Gudang', sort: 'inventory_stock' },
                ...(data?.[0]?.outlet_stock?.map((item: any) => ({
                    key: item.name,
                    label: item.name,
                    sort: 'outlet_stock_' + item.id,
                })) || [])
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.barcode ? item.barcode : '-' }}</td>
                <td>{{ item.name }}</td>
                <td>{{ item.category }}</td>
                <td>{{ item.unit }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    currency: 'IDR',
                }).format(item.price) }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    currency: 'IDR',
                }).format(item.sale_price) }}</td>
                <td>{{ new Intl.NumberFormat('id-ID', {
                    style: 'decimal',
                    currency: 'IDR',
                }).format(item.stock) }}</td>
                <td v-for="(outlet, idx) in item.outlet_stock" :key="`outlet-${index}-${idx}`">
                    <div class="d-flex justify-content-center align-items-center gap-2">
                        <span>{{ new Intl.NumberFormat('id-ID', {
                            style: 'decimal',
                            currency: 'IDR',
                        }).format(outlet.stock) }}</span>
                    </div>
                </td>
            </tr>
        </DataTable>

    </Parent>
</template>
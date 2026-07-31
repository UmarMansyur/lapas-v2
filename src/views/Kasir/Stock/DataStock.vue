<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import ModalStockAlert from './ModalStockAlert.vue';
import { sessionStore } from '../../../stores/session';
import useAPI from '../../../composables/api';
const session = sessionStore();
const stock = ref<any>({
    id: 0,
    category_id: 0,
    name: '',
    barcode: '',
    unit_id: 0,
    price: 0,
    sale_price: 0,
});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['outlet-stock'], '/outlet-stock' + '?outlet_id=' + session.active_outlet?.id);


const clearProduct = () => {
    stock.value = {
        id: 0,
        category_id: 0,
        name: '',
        barcode: '',
        unit_id: 0,
        price: 0,
        sale_price: 0,
        stock_alert: 0,
    }
}

const { baseURL } = useAPI();
const exportStock = () => {
    const url = '/api/export-outlet-stock/' + session.active_outlet?.id;
    window.open(`${baseURL}${url}`, '_blank');
}


</script>

<template>
    <Parent>
        <BreadCrumb title="Data Produk" subtitle="Manajemen Data Produk">
            <div class="page-btn gap-2 d-flex">
                <button type="button" @click="exportStock" class="btn btn-success">
                    <i class="ti ti-file-type-xls"></i>
                    Export Data Stok
                </button>
            </div>
        </BreadCrumb>
        <ModalStockAlert :id="stock?.id?.toString()" :stock_alert="stock?.stock_alert?.toString()" :modal_id="'modal-stock-alert'"
            @refresh-value="clearProduct"></ModalStockAlert>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'barcode', label: 'Barcode', sort: 'barcode' },
                { key: 'name', label: 'Nama Produk', sort: 'name' },
                { key: 'category', label: 'Kategori Produk', sort: 'category_name' },
                { key: 'unit', label: 'Satuan', sort: 'unit_name' },
                { key: 'sale_price', label: 'Harga Jual', sort: 'sale_price' },
                { key: 'stock', label: 'Stok Fisik', sort: 'stock' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.barcode }}</td>
                <td>{{ item.name }}</td>
                <td>{{ item.category_name }}</td>
                <td>{{ item.unit_name }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sale_price) }}</td>
                <td>
                    {{ item.stock }}
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

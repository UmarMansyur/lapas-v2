<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalCategory from './ModalProduct.vue';
import usePagination from '../../../composables/pagination';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import type { Product } from '../../../types/type';
import { sessionStore } from '../../../stores/session';
const session = sessionStore();
const product = ref<Product>({
    id: 0,
    category_id: 0,
    name: '',
    barcode: '',
    unit_id: 0,
    price: 0,
    sale_price: 0,
    is_cashback: true,
});
const { meta, data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['outlet-product'], '/outlet-product?outlet_id=' + session.active_outlet?.id);

// const setProduct = (item: Product) => {
//     product.value = {
//         id: item.id,
//         category_id: item.category_id,
//         name: item.name,
//         barcode: item.barcode,
//         unit_id: item.unit_id,
//         price: item.price,
//         sale_price: item.sale_price,
//         is_cashback: item.is_cashback ? true : false,
//     }
// }

const clearProduct = () => {
    product.value = {
        id: 0,
        category_id: 0,
        name: '',
        barcode: '',
        unit_id: 0,
        price: 0,
        sale_price: 0,
        is_cashback: true,
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Produk" subtitle="Manajemen Data Produk">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-product" class="btn btn-primary"
                    @click="clearProduct">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Produk
                </button>
                <ModalCategory :name="product?.name" :id="product?.id" :barcode="product?.barcode"
                    :unit_id="Number(product?.unit_id)" :price="Number(product?.price)" :sale_price="Number(product?.sale_price)"
                    :category_id="product?.category_id" :is_cashback="product?.is_cashback"
                    @refresh-value="clearProduct" :categories="meta?.categories" :units="meta?.units"></ModalCategory>

            </div>
        </BreadCrumb>
        <div class="alert alert-danger">
            <strong>Perhatian!</strong> Data produk yang dihapus tidak dapat dikembalikan dan akan menghapus stok produk yang ada.
        </div>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'barcode', label: 'Barcode', sort: 'barcode' },
                { key: 'name', label: 'Nama Produk', sort: 'name' },
                { key: 'category', label: 'Kategori Produk', sort: 'category_name' },
                { key: 'unit', label: 'Satuan', sort: 'unit_name' },
                { key: 'price', label: 'Harga Beli', sort: 'price' },
                { key: 'sale_price', label: 'Harga Jual', sort: 'sale_price' },
                // { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.barcode ? item.barcode : "-" }} </td>
                <td>{{ item.name }}</td>
                <td>{{ item.category_name }}</td>
                <td>{{ item.unit_name }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.price) }}</td>
                <td>Rp. {{ new Intl.NumberFormat('id-ID', { style: 'decimal', currency: 'IDR' }).format(item.sale_price) }}</td>
                <!-- <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-product" @click="setProduct(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/product/${item.id}`" queryKey="product"></DeleteButton>
                </td> -->
            </tr>

        </DataTable>
    </Parent>
</template>

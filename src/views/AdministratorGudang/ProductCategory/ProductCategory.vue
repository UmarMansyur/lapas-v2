<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalCategory from './ModalCategory.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import type { ProductCategory } from '../../../types/type';
const productCategory = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['product-category'], '/product-category');

const setProductCategory = (item: ProductCategory) => {
    productCategory.value = {
        name: item.name,
        id: item.id.toString()
    }
}

const clearProductCategory = () => {
    productCategory.value = {
        name: '',
        id: ''
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Kategori Produk" subtitle="Manajemen Kategori Produk">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-category" class="btn btn-primary" @click="clearProductCategory">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Kategori Produk
                </button>
                <ModalCategory :name="productCategory?.name" :id="productCategory?.id" @refresh-value="clearProductCategory"></ModalCategory>

            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'name', label: 'Nama Kategori', sort: 'name' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.name }}</td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-category" @click="setProductCategory(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/product-category/${item.id}`" queryKey="product-category"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>
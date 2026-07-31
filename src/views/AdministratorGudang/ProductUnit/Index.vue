<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalProductUnit from './ModalProductUnit.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import type { ProductUnit } from '../../../types/type';
const productUnit = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['product-unit'], '/product-unit');

const setProductUnit = (item: ProductUnit) => {
    productUnit.value = {
        name: item.name,
        id: item.id.toString()
    }
}

const clearProductUnit = () => {
    productUnit.value = {
        name: '',
        id: ''
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Satuan Produk" subtitle="Manajemen Satuan Produk">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-product-unit" class="btn btn-primary" @click="clearProductUnit">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Satuan Produk
                </button>
                <ModalProductUnit :name="productUnit?.name" :id="productUnit?.id"></ModalProductUnit>

            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'name', label: 'Satuan', sort: 'name' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.name }}</td>
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-product-unit" @click="setProductUnit(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/product-unit/${item.id}`" queryKey="product-unit"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>
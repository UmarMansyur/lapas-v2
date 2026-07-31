<script setup lang="ts">
import Parent from '../../Layout/Parent.vue';
import BreadCrumb from '../../../components/BreadCrumb.vue';
import ModalSupplier from './ModalSupplier.vue';
import usePagination from '../../../composables/pagination';
import DeleteButton from '../../../components/DeleteButton.vue';
import { ref } from 'vue';
import DataTable from '../../../components/DataTable.vue';
import type { Supplier } from '../../../types/type';
import { typeSupplier } from '../../../helpers/function';

const supplier = ref<any>({});
const { data, setSearch, search, setPage, page, totalPage, nextPage, prevPage, startData, endData, totalData, setLimit, limit, isLoading, setSorting, sortBy } = usePagination(['supplier'], '/supplier');

const setSupplier = (item: Supplier) => {
    supplier.value = {
        id: item.id,
        name: item.name,
        phone: item.phone,
        email: item.email,
        type: item.type,
        address: item.address,
        company_name: item.company_name,
    }
}

const clearSupplier = () => {
    supplier.value = {
        id: 0,
        name: '',
        phone: '',
        email: '',
        type: '',
        address: '',
        company_name: '',
    }
}

</script>

<template>
    <Parent>
        <BreadCrumb title="Data Supplier" subtitle="Manajemen Data Supplier">
            <div class="page-btn gap-2 d-flex">
                <button type="button" data-bs-toggle="modal" data-bs-target="#modal-supplier" class="btn btn-primary"
                    @click="clearSupplier">
                    <i class="ti ti-circle-plus me-1"></i>
                    Tambah Data Supplier
                </button>
                <ModalSupplier :name="supplier?.name" :id="supplier?.id" :phone="supplier?.phone"
                    :email="supplier?.email" :type="supplier?.type" :address="supplier?.address"
                    :company_name="supplier?.company_name" @refresh-value="clearSupplier"></ModalSupplier>

            </div>
        </BreadCrumb>
        <DataTable :data="data" :setSearch="setSearch" :search="search" :setPage="setPage" :page="page"
            :totalPage="totalPage" :nextPage="nextPage" :prevPage="prevPage" :startData="startData" :endData="endData"
            :totalData="totalData" :setLimit="setLimit" :limit="limit" :columns="[
                { key: 'code', label: 'Kode Supplier', sort: 'code' },
                { key: 'name', label: 'Narahubung', sort: 'name' },
                { key: 'company_name', label: 'Nama Perusahaan', sort: 'company_name' },
                { key: 'email', label: 'Email', sort: 'email' },
                { key: 'phone', label: 'No. Telepon', sort: 'phone' },
                { key: 'type', label: 'Jenis Supplier', sort: 'type' },
                { key: 'address', label: 'Alamat', sort: 'address' },
                { key: 'action', label: 'Aksi', sort: '', className: 'text-center' },
            ]" :is-loading="isLoading" :sort="sortBy" :set-sort="setSorting">
            <tr v-for="(item, index) in data" :key="index">
                <td>{{ item.code }}</td>
                <td>{{ item.name }}</td>
                <td>{{ item.company_name }}</td>
                <td>{{ item.email }}</td>
                <td>{{ item.phone }}</td>
                <td>{{ typeSupplier(item.type) }}</td>
                <td>{{ item.address }}</td>           
                <td class="text-center gap-2 d-flex justify-content-center">
                    <button type="button" class="btn btn-white p-2" data-bs-toggle="modal"
                        data-bs-target="#modal-supplier" @click="setSupplier(item)">
                        <i class="ti ti-edit fs-16"></i>
                    </button>
                    <DeleteButton :endpoint="`/supplier/${item.id}`" queryKey="supplier"></DeleteButton>
                </td>
            </tr>

        </DataTable>
    </Parent>
</template>

<style scoped lang="css"></style>